import type { Obstacle as CapacityObstacle } from "@tscircuit/capacity-autorouter"
import {
  type PreparedBus,
  matchComponentDogboneViaSites,
} from "@tscircuit/fanout-solver"
import { BaseSolver } from "@tscircuit/solver-utils"
import { type PcbPort, layer_ref } from "circuit-json"
import type { GraphicsObject } from "graphics-debug"
import { getViaBoardLayers } from "../getViaSpanLayers"
import type { Obstacle, SingleLayerConnectionPoint } from "./SimpleRouteJson"
import {
  type BoardPointMm,
  type DogboneBlockingSegment,
  type DogboneBlockingVia,
  type DogboneClearanceRules,
  type DogboneConnectionTarget,
  type DogboneEscapePath,
  type DogboneFanoutSolverInput,
  type DogboneFanoutTrace,
  type PcbComponentId,
  type PcbPortId,
  type SourceTraceId,
  diagnoseBgaZeroSiteTargets,
  distancePointToObstacleMm,
  formatDogboneAssignmentFailureMessage,
  getReadableComponentName,
  getReadableConnectionEndpointSummary,
  getReadablePortLabel,
  isCircularBgaPadGrid,
  pointClearsBoardBoundsMm,
  solvePerimeterDogboneComponent,
} from "./dogbone-fanout-helpers"

/** Local dogbone assignment in right-handed board-world coordinates in mm
 * (+X right, +Y up, +Z above), replayable without a Circuit or component tree.
 * Each step advances one component assignment or one validated escape trace. */
export class DogboneFanoutSolver extends BaseSolver {
  phase: "preparing" | "assigning_sites" | "creating_traces" | "complete" =
    "preparing"
  private sources: {
    port: {
      pcb_port_id: PcbPortId
      pcb_component_id: PcbComponentId
      x: number
      y: number
      layers: PcbPort["layers"]
    }
    point: SingleLayerConnectionPoint
    sourceObstacle: CapacityObstacle
    sourceTraceId?: SourceTraceId
  }[] = []
  private sites = new Map<number, BoardPointMm>()
  private paths = new Map<number, BoardPointMm[]>()
  private traces: DogboneFanoutTrace[] = []
  private steps: Generator<void>

  constructor(public readonly params: DogboneFanoutSolverInput) {
    super()
    this.MAX_ITERATIONS = Math.max(params.input.connections.length * 4 + 20, 64)
    this.steps = this.solveSteps()
  }

  getConstructorParams(): [DogboneFanoutSolverInput] {
    return [this.params]
  }

  _step() {
    try {
      if (this.steps.next().done) {
        this.phase = "complete"
        this.progress = 1
        this.solved = true
      }
    } catch (error) {
      this.error = error instanceof Error ? error.message : String(error)
      this.failed = true
    }
  }

  getOutput(): DogboneFanoutTrace[] {
    if (!this.solved)
      throw new Error(this.error ?? "Dogbone fanout is not solved")
    return this.traces
  }

  visualize(): GraphicsObject {
    const obstacles = this.params.input.obstacles as Obstacle[]
    return {
      rects: obstacles
        .filter((pad) => pad.shape !== "circle")
        .map((pad) => ({
          center: pad.center,
          width: pad.width,
          height: pad.height,
          fill: "rgba(200,40,40,0.3)",
        })),
      circles: [
        ...obstacles
          .filter((pad) => pad.shape === "circle")
          .map((pad) => ({
            center: pad.center,
            radius: pad.width / 2,
            fill: "rgba(200,40,40,0.3)",
          })),
        ...[...this.sites.values()].map((center) => ({
          center,
          radius:
            (this.params.input.minViaPadDiameter ??
              this.params.input.minViaDiameter ??
              0.6) / 2,
          fill: "orange",
        })),
      ],
      lines: [...this.paths].map(([, points]) => ({
        points,
        strokeColor: "orange",
        strokeWidth: this.params.input.minTraceWidth,
      })),
    }
  }

  private *solveSteps(): Generator<void> {
    const { input, fanoutRoutingLayers } = this.params
    const obstacles = input.obstacles as unknown as CapacityObstacle[]
    const traceWidth = input.minTraceWidth
    const traceClearance = input.minTraceToPadEdgeClearance ?? 0.1
    const viaDiameter = input.minViaPadDiameter ?? input.minViaDiameter ?? 0.6
    const holeDiameter = input.minViaHoleDiameter ?? 0.3
    const viaPadClearance = input.minViaEdgeToPadEdgeClearance ?? traceClearance
    const viaToViaCopperClearance = Math.max(
      traceClearance,
      viaPadClearance,
      input.minPadEdgeToPadEdgeClearance ?? 0.1,
    )
    const boardEdgeClearance =
      input.minBoardEdgeClearance ?? Math.max(traceClearance, 0.2)
    const holeClearance =
      input.minViaHoleEdgeToViaHoleEdgeClearance ?? traceClearance

    const layers = getViaBoardLayers(input.layerCount)
    const allowedLayers = fanoutRoutingLayers ?? layers
    if (
      allowedLayers.some(
        (layer) => !layers.some((boardLayer) => boardLayer === layer),
      )
    ) {
      throw new Error(
        `Dogbone fanout targets an unavailable board layer (${allowedLayers.join(", ")}); available board layers: ${layers.join(", ")}`,
      )
    }

    const findPadForPoint = (
      point: SingleLayerConnectionPoint,
    ): CapacityObstacle | undefined => {
      if (!point.pcb_port_id) return undefined
      const exactCenterPad = obstacles.find(
        (pad) =>
          pad.componentId &&
          Math.hypot(pad.center.x - point.x, pad.center.y - point.y) < 1e-6,
      )
      if (exactCenterPad) return exactCenterPad
      return obstacles.find(
        (pad) =>
          pad.componentId &&
          pad.layers.includes(point.layer) &&
          distancePointToObstacleMm(point, pad) <= 1e-6,
      )
    }

    const seenPortKeys = new Set<string>()
    const collectedSources: typeof this.sources = []

    for (const connection of input.connections) {
      const portEntries = connection.pointsToConnect.flatMap((point) => {
        const pad = findPadForPoint(point)
        return point.pcb_port_id && pad ? [{ point, pad }] : []
      })
      if (portEntries.length === 0) {
        throw new Error(
          `Dogbone connection (${getReadableConnectionEndpointSummary(connection.pointsToConnect)}) has no source pad`,
        )
      }
      // When an explicit routing phase connects a pad needing layer transition
      // to a pad already on the sole requested routing layer, escape only the
      // pad(s) that have a distinct target layer.
      const entriesWithDistinctTargetLayer =
        portEntries.length > 1 && fanoutRoutingLayers !== undefined
          ? portEntries.filter(({ point }) =>
              allowedLayers.some((layer) => layer !== point.layer),
            )
          : portEntries
      const selectedEntries =
        entriesWithDistinctTargetLayer.length > 0
          ? entriesWithDistinctTargetLayer
          : portEntries

      for (const { point, pad } of selectedEntries) {
        const pcbPortId = point.pcb_port_id as PcbPortId
        const dedupeKey = `${pcbPortId}:${point.layer}`
        if (seenPortKeys.has(dedupeKey)) continue
        seenPortKeys.add(dedupeKey)
        collectedSources.push({
          port: {
            pcb_port_id: pcbPortId,
            pcb_component_id: pad.componentId as PcbComponentId,
            x: point.x,
            y: point.y,
            layers: [layer_ref.parse(point.layer)],
          },
          point,
          sourceObstacle: pad,
          sourceTraceId: connection.source_trace_id,
        })
      }
    }

    this.sources = collectedSources

    interface ComponentGroup {
      componentId: PcbComponentId
      componentName: string
      pads: CapacityObstacle[]
      xs: number[]
      ys: number[]
      targets: DogboneConnectionTarget[]
    }

    const componentGroupsById = new Map<PcbComponentId, ComponentGroup>()
    const targets: DogboneConnectionTarget[] = this.sources.map(
      ({ port, point, sourceObstacle, sourceTraceId }, targetIndex) => {
        if (port.layers.length !== 1 || !layers.includes(port.layers[0]!)) {
          throw new Error(
            "Dogbone fanout requires a single-layer SMT source pad",
          )
        }
        const sourceLayer = port.layers[0]!
        const targetLayer = allowedLayers.find((layer) => layer !== sourceLayer)
        let group = componentGroupsById.get(port.pcb_component_id)
        if (!group) {
          const pads = obstacles.filter(
            (obstacle) => obstacle.componentId === port.pcb_component_id,
          )
          const componentPortSelectors = this.sources
            .filter((s) => s.port.pcb_component_id === port.pcb_component_id)
            .map((s) => s.point.port_selector)
          const componentName = getReadableComponentName({
            componentObstacles: pads,
            portSelectors: componentPortSelectors,
          })
          const xs = [
            ...new Set(pads.map((pad) => Math.round(pad.center.x * 1e6) / 1e6)),
          ].sort((a, b) => a - b)
          const ys = [
            ...new Set(pads.map((pad) => Math.round(pad.center.y * 1e6) / 1e6)),
          ].sort((a, b) => a - b)
          group = {
            componentId: port.pcb_component_id,
            componentName,
            pads,
            xs,
            ys,
            targets: [],
          }
          componentGroupsById.set(port.pcb_component_id, group)
        }
        const portLabel = getReadablePortLabel({
          point,
          sourceObstacle,
          componentName: group.componentName,
        })
        if (!targetLayer) {
          throw new Error(
            `Dogbone fanout requires a legal layer distinct from the source pad for ${portLabel} on layer "${sourceLayer}"`,
          )
        }
        const target: DogboneConnectionTarget = {
          targetIndex,
          port: {
            pcb_port_id: port.pcb_port_id,
            pcb_component_id: port.pcb_component_id,
            x: port.x,
            y: port.y,
          },
          portLabel,
          sourceLayer,
          targetLayer,
          sourceObstacle,
          sourceTraceId,
        }
        group.targets.push(target)
        return target
      },
    )

    const blockingSegments: DogboneBlockingSegment[] = []
    const blockingVias: DogboneBlockingVia[] = []

    // Earlier phases own immutable copper. Share sites only with an explicitly
    // matching net; unnamed traces must never accidentally become same-net.
    for (const [traceIndex, trace] of (input.traces ?? []).entries()) {
      const aliases = [trace.connection_name, trace.source_trace_id].filter(
        Boolean,
      )
      const ownerTargetIndex = targets.findIndex((target) => {
        const sourceConnection = input.connections.find((conn) =>
          conn.pointsToConnect.some(
            (pt) => pt.pcb_port_id === target.port.pcb_port_id,
          ),
        )
        return [
          sourceConnection?.name,
          sourceConnection?.source_trace_id,
          target.sourceTraceId,
        ].some((id) => id && aliases.includes(id))
      })
      const connectionIndex =
        ownerTargetIndex >= 0 ? ownerTargetIndex : -traceIndex - 1

      for (const [index, point] of trace.route.entries()) {
        const prior = trace.route[index - 1]
        if (
          point.route_type === "wire" &&
          prior?.route_type === "wire" &&
          point.layer === prior.layer
        ) {
          blockingSegments.push({
            connectionIndex,
            segment: {
              start: prior,
              end: point,
              width: Math.max(prior.width, point.width),
              layer: point.layer,
            },
          })
        } else if (point.route_type === "via" && prior?.route_type === "wire") {
          blockingSegments.push({
            connectionIndex,
            segment: {
              start: prior,
              end: point,
              width: prior.width,
              layer: prior.layer,
            },
          })
        } else if (point.route_type === "wire" && prior?.route_type === "via") {
          blockingSegments.push({
            connectionIndex,
            segment: {
              start: prior,
              end: point,
              width: point.width,
              layer: point.layer,
            },
          })
        }
        if (point.route_type === "via") {
          const from = layers.indexOf(
            point.from_layer as (typeof layers)[number],
          )
          const to = layers.indexOf(point.to_layer as (typeof layers)[number])
          blockingVias.push({
            connectionIndex,
            center: point,
            diameter: point.via_diameter ?? viaDiameter,
            spanLayers:
              point.layers ??
              (from >= 0 && to >= 0
                ? layers.slice(Math.min(from, to), Math.max(from, to) + 1)
                : layers),
          })
        }
      }
    }

    // Solve higher-pin-count packages first so dense ICs claim coherent
    // perimeter rings before nearby passives or crystals pick escape directions.
    const orderedGroups = [...componentGroupsById.values()].sort(
      (a, b) => b.targets.length - a.targets.length,
    )

    const solvedPathsByTargetIndex = new Map<number, DogboneEscapePath>()
    const viaBoardMargin = viaDiameter / 2 + boardEdgeClearance

    for (const group of orderedGroups) {
      this.phase = "assigning_sites"
      yield

      const clearanceRules: DogboneClearanceRules = {
        traceWidth,
        traceClearance,
        viaPadClearance,
        viaToViaCopperClearance,
        viaDiameter,
        holeDiameter,
        holeClearance,
        boardEdgeClearance,
        bounds: input.bounds,
        obstacles,
        blockingSegments,
        blockingVias,
      }

      const isCircularBga = isCircularBgaPadGrid({
        pads: group.pads,
        xCoordinates: group.xs,
        yCoordinates: group.ys,
      })

      let groupSolvedPaths: Map<number, DogboneEscapePath> | null = null

      if (group.xs.length >= 2 && group.ys.length >= 2) {
        const pitch = (coordinates: number[]) =>
          Math.min(...coordinates.slice(1).map((v, i) => v - coordinates[i]!))
        const pitchX = pitch(group.xs)
        const pitchY = pitch(group.ys)
        const bus: PreparedBus = {
          busId: group.componentId,
          componentId: group.componentId,
          componentObstacles: group.pads,
          connections: group.targets.map((target) => {
            const sourcePoint = {
              x: target.port.x,
              y: target.port.y,
              layer: target.sourceLayer,
              pcb_port_id: target.port.pcb_port_id,
            }
            return {
              connectionIndex: target.targetIndex,
              connection: {
                name: target.port.pcb_port_id,
                pointsToConnect: [sourcePoint],
              },
              sourcePoint,
              sourcePointIndex: 0,
              sourceLayer: target.sourceLayer,
              sourceObstacle: target.sourceObstacle,
              targetPoint: sourcePoint,
            }
          }),
          direction: "down",
          termination: {
            type: "plane",
            layer: group.targets[0]!.targetLayer,
          },
          componentBounds: {
            minX: group.xs[0]!,
            maxX: group.xs.at(-1)!,
            minY: group.ys[0]!,
            maxY: group.ys.at(-1)!,
          },
          sharedBoundary: input.bounds,
          xCoordinates: group.xs,
          yCoordinates: group.ys,
          pitchX,
          pitchY,
        }

        const bgaAssignment = matchComponentDogboneViaSites([bus], {
          traceWidth,
          clearance: Math.max(traceClearance, viaPadClearance),
          viaDiameter,
          viaHoleDiameter: holeDiameter,
          holeToHoleClearance: holeClearance,
          additionalObstacles: obstacles,
          blockingSegments,
          blockingVias,
        })

        if (bgaAssignment && bgaAssignment.size === group.targets.length) {
          const allWithinBoundsAnd45 = group.targets.every((target) => {
            const via = bgaAssignment.get(target.targetIndex)
            if (!via) return false
            const dx = Math.abs(via.x - target.port.x)
            const dy = Math.abs(via.y - target.port.y)
            if (dx > 1e-6 && dy > 1e-6 && Math.abs(dx - dy) > 1e-6) {
              return false
            }
            return pointClearsBoardBoundsMm({
              point: via,
              bounds: input.bounds,
              margin: viaBoardMargin,
            })
          })
          if (allWithinBoundsAnd45) {
            groupSolvedPaths = new Map()
            for (const target of group.targets) {
              const via = bgaAssignment.get(target.targetIndex)!
              const start = { x: target.port.x, y: target.port.y }
              groupSolvedPaths.set(target.targetIndex, {
                via,
                wirePoints: [start, via],
                segments: [
                  {
                    start,
                    end: via,
                    width: traceWidth,
                    layer: target.sourceLayer,
                  },
                ],
              })
            }
          }
        }

        if (!groupSolvedPaths && isCircularBga) {
          const zeroCandidateTargets = diagnoseBgaZeroSiteTargets({
            componentPads: group.pads,
            targets: group.targets,
            xCoordinates: group.xs,
            yCoordinates: group.ys,
            pitchX,
            pitchY,
            rules: clearanceRules,
          })
          throw new Error(
            formatDogboneAssignmentFailureMessage({
              componentName: group.componentName,
              zeroCandidateTargets,
              conflictingPortLabel: group.targets[0]?.portLabel,
              rules: clearanceRules,
            }),
          )
        }
      }

      if (!groupSolvedPaths) {
        const perimeterResult = solvePerimeterDogboneComponent({
          componentPads: group.pads,
          targets: group.targets,
          rules: clearanceRules,
        })
        if (!perimeterResult.pathsByTargetIndex) {
          throw new Error(
            formatDogboneAssignmentFailureMessage({
              componentName: group.componentName,
              zeroCandidateTargets: perimeterResult.zeroCandidateTargets,
              conflictingPortLabel: perimeterResult.conflictingPortLabel,
              rules: clearanceRules,
            }),
          )
        }
        groupSolvedPaths = perimeterResult.pathsByTargetIndex
      }

      for (const target of group.targets) {
        const escapePath = groupSolvedPaths.get(target.targetIndex)!
        solvedPathsByTargetIndex.set(target.targetIndex, escapePath)
        this.sites.set(target.targetIndex, escapePath.via)
        this.paths.set(target.targetIndex, escapePath.wirePoints)
        for (const segment of escapePath.segments) {
          blockingSegments.push({
            connectionIndex: target.targetIndex,
            segment,
          })
        }
        blockingVias.push({
          connectionIndex: target.targetIndex,
          center: escapePath.via,
          diameter: viaDiameter,
          spanLayers: layers,
        })
      }
    }

    this.phase = "creating_traces"
    for (const [index, target] of targets.entries()) {
      const escapePath = solvedPathsByTargetIndex.get(index)!
      const { via, wirePoints } = escapePath
      if (
        !pointClearsBoardBoundsMm({
          point: via,
          bounds: input.bounds,
          margin: viaBoardMargin,
        })
      ) {
        throw new Error(
          `Dogbone via for ${target.portLabel} violates board-edge clearance`,
        )
      }

      this.traces.push({
        type: "pcb_trace",
        pcb_trace_id: `dogbone_${target.port.pcb_port_id}`,
        source_trace_id: target.sourceTraceId,
        connectsTo: [target.port.pcb_port_id],
        route: [
          ...wirePoints.map((pt) => ({
            route_type: "wire" as const,
            x: pt.x,
            y: pt.y,
            layer: target.sourceLayer,
            width: traceWidth,
          })),
          {
            route_type: "via",
            ...via,
            from_layer: target.sourceLayer,
            to_layer: target.targetLayer,
            via_diameter: viaDiameter,
            via_hole_diameter: holeDiameter,
            layers,
          },
          {
            route_type: "wire",
            ...via,
            layer: target.targetLayer,
            width: traceWidth,
          },
          {
            route_type: "wire",
            ...via,
            layer: target.targetLayer,
            width: traceWidth,
          },
        ],
      })
      this.progress = (index + 1) / targets.length
      yield
    }
  }
}
