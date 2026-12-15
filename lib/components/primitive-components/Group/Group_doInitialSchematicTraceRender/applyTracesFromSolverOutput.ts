import type { CircuitJsonUtilObjects } from "@tscircuit/circuit-json-util"
import {
  type Bounds,
  getBoundFromCenteredRect,
  pointToBoundsDistance,
  pointToSegmentDistance,
  segmentToBoundsMinDistance,
  segmentToSegmentMinDistance,
} from "@tscircuit/math-utils"
import { SchematicTracePipelineSolver } from "@tscircuit/schematic-trace-solver"
import type { SchematicTrace } from "circuit-json"
import Debug from "debug"
import { computeSchematicNetLabelCenter } from "lib/utils/schematic/computeSchematicNetLabelCenter"
import { getSchematicComponentWithTextBounds } from "lib/utils/schematic/getSchematicComponentWithTextBounds"
import { isCircuitJsonSymbol } from "lib/utils/schematic/isCircuitJsonSymbol"
import { isValidElement } from "react"
import { Port } from "../../Port"
import type { SolverInputContext } from "./createSchematicTraceSolverInputProblem"
import { Group } from "../Group"
import { computeCrossings } from "./compute-crossings"
import { computeJunctions } from "./compute-junctions"
import { createCanonicalSchematicNetLabelTextResolver } from "./createCanonicalSchematicNetLabelTextResolver"
import {
  type DetourRoutingObstacles,
  type FacingDirection,
  findInteriorPinOrthogonalDetour,
  getAnchoredNetLabelObstacleBounds,
  getPinLabelObstacleBounds,
  type SiblingPortObstacle,
} from "./find-interior-pin-orthogonal-detour"
import { getConnectedSchematicTracePaths } from "./get-connected-schematic-trace-paths"
import type { AxisDirection } from "./getSide"
import { oppositeSide } from "./oppositeSide"
import { type SchematicPortId, asSchematicPortId } from "./port-id-types"
import { removeOverlappingSameNetCrossingSegments } from "./remove-overlapping-same-net-crossing-segments"
import type { Point } from "./segment-intersection"
import {
  removeRedundantTracesToNetLabels,
  type SchematicRoutingTerminal,
} from "./remove-redundant-traces-to-net-labels"

export type { SiblingPortObstacle }

const debug = Debug("Group_doInitialSchematicTraceRender")

const MAX_PIN_SNAP_GAP = 1.5
const COLLINEARITY_AREA_TOLERANCE = 1e-12
const PIN_CONNECTION_DISTANCE_TOLERANCE = 1e-6
const SIBLING_PORT_CLEARANCE = 0.05
const SIBLING_PORT_STEM_CLEARANCE = 0.02

const doesSegmentCrossSiblingPort = (args: {
  from: Point
  to: Point
  portId: SchematicPortId
  schematicComponentId?: string
  sourcePortId?: string
  connectivityKey?: string
  siblingPortObstaclesByComponentId?: Map<string, SiblingPortObstacle[]>
  checkNetLabelBounds: boolean
}): boolean => {
  const {
    from,
    to,
    portId,
    schematicComponentId,
    sourcePortId,
    connectivityKey,
    siblingPortObstaclesByComponentId,
    checkNetLabelBounds,
  } = args
  if (!schematicComponentId || !siblingPortObstaclesByComponentId) return false
  const siblings = siblingPortObstaclesByComponentId.get(schematicComponentId)
  if (!siblings || siblings.length <= 1) return false

  for (const sibling of siblings) {
    if (sibling.schematicPortId === portId) continue
    if (sibling.sourcePortId && sibling.sourcePortId === sourcePortId) continue
    if (
      (sibling.center.x - from.x) ** 2 + (sibling.center.y - from.y) ** 2 <=
      PIN_CONNECTION_DISTANCE_TOLERANCE ** 2
    ) {
      continue
    }
    if (
      connectivityKey &&
      sibling.connectivityKey &&
      sibling.connectivityKey === connectivityKey
    ) {
      continue
    }

    if (
      pointToSegmentDistance(sibling.center, from, to) <= SIBLING_PORT_CLEARANCE
    ) {
      return true
    }

    if (
      sibling.stemSegment &&
      segmentToSegmentMinDistance(
        from,
        to,
        sibling.stemSegment.from,
        sibling.stemSegment.to,
      ) <= SIBLING_PORT_STEM_CLEARANCE
    ) {
      return true
    }

    if (
      checkNetLabelBounds &&
      sibling.netLabelBounds &&
      segmentToBoundsMinDistance(from, to, sibling.netLabelBounds) <=
        PIN_CONNECTION_DISTANCE_TOLERANCE
    ) {
      return true
    }
  }

  return false
}

/**
 * Adds the internal pin stub omitted by the schematic trace solver.
 *
 * A component's routing box can be expanded to include its text or asymmetric
 * custom-symbol pins, placing an actual pin inside the box. The solver projects
 * that pin to the box edge. Close the resulting gap back to the real pin; for
 * larger gaps, only do so when the projected endpoint lies within the
 * component's routing bounds.
 */
export function extendTraceEndpointsToReachPinsInsideExpandedBoundingBox(
  params: {
    points: Array<{ x: number; y: number }>
    schematicPortIds: SchematicPortId[]
    componentBoundsByPortId: Map<SchematicPortId, Bounds>
    connectedTracePaths: Point[][]
    siblingPortObstaclesByComponentId?: Map<string, SiblingPortObstacle[]>
    customSymbolPortIds?: Set<SchematicPortId>
    stemSegmentBySchematicPortId?: Map<
      SchematicPortId,
      { from: Point; to: Point }
    >
    detourObstacles?: DetourRoutingObstacles
    blockedCustomSymbolPortIdsOut?: Set<SchematicPortId>
  },
  db: CircuitJsonUtilObjects,
): Array<{ x: number; y: number }> {
  const {
    points,
    schematicPortIds,
    componentBoundsByPortId,
    siblingPortObstaclesByComponentId,
    customSymbolPortIds,
    stemSegmentBySchematicPortId,
    detourObstacles,
    blockedCustomSymbolPortIdsOut,
  } = params
  const centers = schematicPortIds
    .map((id) => {
      const schematicPort = db.schematic_port.get(id)
      const center = schematicPort?.center
      const bounds = componentBoundsByPortId.get(id)
      if (!schematicPort || !center || !bounds) return null
      const connectivityKey = schematicPort.source_port_id
        ? db.source_port.get(schematicPort.source_port_id)
            ?.subcircuit_connectivity_map_key
        : undefined
      return {
        id,
        schematicComponentId: schematicPort.schematic_component_id,
        sourcePortId: schematicPort.source_port_id,
        connectivityKey,
        facingDirection: schematicPort.facing_direction as
          | FacingDirection
          | undefined,
        center,
        bounds,
      }
    })
    .filter((port): port is NonNullable<typeof port> => port !== null)
  if (centers.length === 0) return points

  const result = points.map((p) => ({ x: p.x, y: p.y }))
  const d2 = (a: { x: number; y: number }, b: { x: number; y: number }) =>
    (a.x - b.x) ** 2 + (a.y - b.y) ** 2
  const usedCenters = new Set<number>()

  for (let i = 0; i < centers.length; i++) {
    if (result.some((p) => d2(centers[i]!.center, p) <= 1e-12)) {
      usedCenters.add(i)
    }
  }

  const ALIGN_EPS = 1e-3
  const endpoints: Array<"start" | "end"> = ["start", "end"]
  const candidates: Array<{
    endpoint: "start" | "end"
    centerIndex: number
    dist: number
  }> = []
  const blockedCandidates: Array<{
    endpoint: "start" | "end"
    centerIndex: number
    dist: number
  }> = []
  const isPinAlreadyConnected = (center: Point) =>
    params.connectedTracePaths.some((path) =>
      path.some((point, pointIndex) => {
        const nextPoint = path[pointIndex + 1] ?? point
        return (
          pointToSegmentDistance(center, point, nextPoint) <=
          PIN_CONNECTION_DISTANCE_TOLERANCE
        )
      }),
    )

  for (const endpoint of endpoints) {
    const endpointPoint =
      endpoint === "start" ? result[0]! : result[result.length - 1]!
    for (let i = 0; i < centers.length; i++) {
      if (usedCenters.has(i)) continue
      const {
        id,
        schematicComponentId,
        sourcePortId,
        connectivityKey,
        center,
        bounds,
      } = centers[i]!
      const dist = d2(center, endpointPoint)
      if (
        Math.abs(center.x - endpointPoint.x) > ALIGN_EPS &&
        Math.abs(center.y - endpointPoint.y) > ALIGN_EPS
      ) {
        continue
      }
      if (
        dist > MAX_PIN_SNAP_GAP ** 2 &&
        pointToBoundsDistance(endpointPoint, bounds) > ALIGN_EPS
      ) {
        continue
      }
      if (
        doesSegmentCrossSiblingPort({
          from: center,
          to: endpointPoint,
          portId: id,
          schematicComponentId,
          sourcePortId,
          connectivityKey,
          siblingPortObstaclesByComponentId,
          checkNetLabelBounds: Boolean(customSymbolPortIds?.has(id)),
        })
      ) {
        blockedCandidates.push({ endpoint, centerIndex: i, dist })
        continue
      }
      const neighbor =
        endpoint === "start" ? result[1]! : result[result.length - 2]!
      const towardNeighborX = neighbor.x - endpointPoint.x
      const towardNeighborY = neighbor.y - endpointPoint.y
      const extensionX = center.x - endpointPoint.x
      const extensionY = center.y - endpointPoint.y
      // The cross product checks collinearity (mm²); the dot product checks
      // whether the extension goes back toward the neighboring trace point.
      const doublesBack =
        Math.abs(towardNeighborX * extensionY - towardNeighborY * extensionX) <=
          COLLINEARITY_AREA_TOLERANCE &&
        towardNeighborX * extensionX + towardNeighborY * extensionY > 0
      // Keep ordinary pin stubs. Only omit a reverse extension when a
      // physically connected solver path already reaches the pin.
      if (doublesBack) {
        if (isPinAlreadyConnected(center)) {
          // Neither endpoint should claim this pin, including queued candidates.
          usedCenters.add(i)
          continue
        }
      }
      candidates.push({ endpoint, centerIndex: i, dist })
    }
  }
  candidates.sort((a, b) => a.dist - b.dist)
  blockedCandidates.sort((a, b) => a.dist - b.dist)

  const usedEndpoints = new Set<"start" | "end">()
  for (const { endpoint, centerIndex, dist } of candidates) {
    if (usedEndpoints.has(endpoint) || usedCenters.has(centerIndex)) continue
    usedCenters.add(centerIndex)
    usedEndpoints.add(endpoint)
    if (dist <= 1e-12) continue
    const center = centers[centerIndex]!.center
    if (endpoint === "start") result.unshift({ x: center.x, y: center.y })
    else result.push({ x: center.x, y: center.y })
  }

  for (const { endpoint, centerIndex, dist } of blockedCandidates) {
    if (usedEndpoints.has(endpoint) || usedCenters.has(centerIndex)) continue
    const portInfo = centers[centerIndex]!
    if (dist <= 1e-12 || isPinAlreadyConnected(portInfo.center)) {
      usedCenters.add(centerIndex)
      continue
    }
    const pathFromBlockedEndpoint =
      endpoint === "start" ? result : [...result].reverse()
    const detour = findInteriorPinOrthogonalDetour({
      pathFromBlockedEndpoint,
      rawTracePoints: points,
      center: portInfo.center,
      bounds: portInfo.bounds,
      portId: portInfo.id,
      schematicComponentId: portInfo.schematicComponentId,
      sourcePortId: portInfo.sourcePortId,
      connectivityKey: portInfo.connectivityKey,
      facingDirection: portInfo.facingDirection,
      ownStemSegment: stemSegmentBySchematicPortId?.get(portInfo.id),
      siblingPortObstaclesByComponentId,
      connectedTracePaths: params.connectedTracePaths,
      detourObstacles,
    })
    if (detour) {
      usedCenters.add(centerIndex)
      usedEndpoints.add(endpoint)
      const orientedDetour =
        endpoint === "start" ? detour : [...detour].reverse()
      result.splice(0, result.length, ...orientedDetour)
    } else if (customSymbolPortIds?.has(portInfo.id)) {
      blockedCustomSymbolPortIdsOut?.add(portInfo.id)
    }
  }

  return result
}

export function applyTracesFromSolverOutput(args: {
  group: Group<any>
  solver: SchematicTracePipelineSolver
  userNetIdToConnKey: Map<string, string>
  schematicPortIdsWithPreExistingNetLabels: Set<SchematicPortId>
  schematicSheetId?: SchematicTrace["schematic_sheet_id"]
  sourceTraceIdByPinPairKey?: SolverInputContext["sourceTraceIdByPinPairKey"]
}) {
  const {
    group,
    solver,
    userNetIdToConnKey,
    schematicPortIdsWithPreExistingNetLabels,
    schematicSheetId,
  } = args
  const { db } = group.root!
  const routedPinBySchematicPortId = new Map(
    solver.inputProblem.chips.flatMap((chip) =>
      chip.pins.map((pin) => [asSchematicPortId(pin.pinId), pin] as const),
    ),
  )

  const allPortComponents = group.selectAll<Port>("port")
  const customSymbolPortIds = new Set(
    allPortComponents
      .filter((port) => {
        if (!port._getSymbolAncestor()) return false
        const symbol = port.getParentNormalComponent()?._parsedProps.symbol
        return isValidElement(symbol) || isCircuitJsonSymbol(symbol)
      })
      .map((port) => port.schematic_port_id)
      .filter(
        (schematicPortId): schematicPortId is string =>
          schematicPortId !== null && schematicPortId !== undefined,
      )
      .map(asSchematicPortId),
  )

  const stemSegmentBySchematicPortId = new Map<
    SchematicPortId,
    { from: Point; to: Point }
  >()
  for (const portComponent of allPortComponents) {
    if (
      !portComponent.schematic_port_id ||
      !portComponent.schematic_stem_line_id
    ) {
      continue
    }
    const line = db.schematic_line.get(portComponent.schematic_stem_line_id)
    if (!line) continue
    stemSegmentBySchematicPortId.set(
      asSchematicPortId(portComponent.schematic_port_id),
      {
        from: { x: line.x1, y: line.y1 },
        to: { x: line.x2, y: line.y2 },
      },
    )
  }

  const solverChipBoundsByChipId = new Map<string, Bounds>(
    solver.inputProblem.chips.map((chip) => [
      chip.chipId,
      getBoundFromCenteredRect({
        center: chip.center,
        width: chip.width,
        height: chip.height,
      }),
    ]),
  )

  const componentBoundsByPortId = new Map<SchematicPortId, Bounds>()
  for (const schematicComponent of db.schematic_component.list()) {
    const textInclusiveBounds = getSchematicComponentWithTextBounds({
      db,
      schematicComponent,
    })
    const componentBounds = getBoundFromCenteredRect({
      center: schematicComponent.center,
      width: schematicComponent.size.width,
      height: schematicComponent.size.height,
    })
    const solverChipBounds = solverChipBoundsByChipId.get(
      schematicComponent.schematic_component_id,
    )
    for (const port of db.schematic_port.list({
      schematic_component_id: schematicComponent.schematic_component_id,
    })) {
      const schematicPortId = asSchematicPortId(port.schematic_port_id)
      if (!textInclusiveBounds && !customSymbolPortIds.has(schematicPortId)) {
        continue
      }

      const baseBounds = textInclusiveBounds ?? componentBounds
      const routingBounds = solverChipBounds
        ? {
            minX: Math.min(baseBounds.minX, solverChipBounds.minX),
            maxX: Math.max(baseBounds.maxX, solverChipBounds.maxX),
            minY: Math.min(baseBounds.minY, solverChipBounds.minY),
            maxY: Math.max(baseBounds.maxY, solverChipBounds.maxY),
          }
        : baseBounds

      componentBoundsByPortId.set(schematicPortId, routingBounds)
    }
  }

  // Use the final pipeline output so same-net branches share clean junctions.
  const traces =
    solver.inlineNetLabelSolver?.getOutput().traces ??
    solver.sameNetJunctionAlignmentSolver?.getOutput().traces ??
    solver.netLabelTraceCollisionSolver?.getOutput().traces ??
    solver.traceCleanupSolver?.getOutput().traces ??
    solver.traceLabelOverlapAvoidanceSolver?.getOutput().traces ??
    solver.schematicTraceLinesSolver?.solvedTracePaths

  const netLabelPlacements =
    solver.inlineNetLabelSolver?.getOutput().netLabelPlacements ??
    solver.netLabelNetLabelCollisionSolver?.getOutput().netLabelPlacements ??
    solver.netLabelTraceCollisionSolver?.getOutput().netLabelPlacements ??
    solver.netLabelPlacementSolver?.netLabelPlacements ??
    solver.traceLabelOverlapAvoidanceSolver?.getOutput().netLabelPlacements ??
    []

  const routedSchematicPortIds = new Set(
    (traces ?? []).flatMap((trace) =>
      (trace.pinIds ?? []).map(asSchematicPortId),
    ),
  )
  const resolveCanonicalNetLabelText =
    createCanonicalSchematicNetLabelTextResolver(group)
  const globalConnMap = solver.mspConnectionPairSolver?.globalConnMap
  const netLabelBoundsBySchematicPortId = new Map<SchematicPortId, Bounds>()
  const allNetLabelObstacles: DetourRoutingObstacles["netLabelObstacles"] = []
  for (const existingLabel of db.schematic_net_label.list()) {
    if (
      schematicSheetId !== undefined &&
      existingLabel.schematic_sheet_id !== schematicSheetId
    ) {
      continue
    }
    if (
      !existingLabel.anchor_position ||
      !existingLabel.center ||
      !existingLabel.text
    ) {
      continue
    }
    const bounds = getAnchoredNetLabelObstacleBounds({
      anchorPosition: existingLabel.anchor_position,
      anchorSide: existingLabel.anchor_side,
      center: existingLabel.center,
      text: existingLabel.text,
    })
    allNetLabelObstacles.push({
      bounds,
      connectivityKey: existingLabel.source_net_id ?? undefined,
    })
    for (const port of db.schematic_port.list()) {
      if (
        Math.hypot(
          port.center.x - existingLabel.anchor_position.x,
          port.center.y - existingLabel.anchor_position.y,
        ) <= SIBLING_PORT_CLEARANCE
      ) {
        netLabelBoundsBySchematicPortId.set(
          asSchematicPortId(port.schematic_port_id),
          bounds,
        )
      }
    }
  }
  for (const placement of netLabelPlacements) {
    if (placement.pinIds.length !== 1 || !placement.pinIds[0]) continue
    const portId = asSchematicPortId(placement.pinIds[0])
    if (
      routedSchematicPortIds.has(portId) ||
      schematicPortIdsWithPreExistingNetLabels.has(portId)
    ) {
      continue
    }
    const anchorSchPort = db.schematic_port.get(portId)
    if (!anchorSchPort?.center) continue
    const placementUserNetId = globalConnMap
      ?.getIdsConnectedToNet(placement.globalConnNetId)
      .find((id) => userNetIdToConnKey.get(id))
    const sourcePortConnKey = anchorSchPort.source_port_id
      ? db.source_port.get(anchorSchPort.source_port_id)
          ?.subcircuit_connectivity_map_key
      : undefined
    const placementConnKey =
      sourcePortConnKey ??
      (placementUserNetId
        ? userNetIdToConnKey.get(placementUserNetId)
        : undefined)
    const text =
      placement.netLabelText ??
      (placementConnKey
        ? resolveCanonicalNetLabelText({
            subcircuitConnectivityMapKey: placementConnKey,
          }).name
        : (placement.netId ?? placement.globalConnNetId))
    const anchor_side = oppositeSide(placement.orientation as AxisDirection)
    const center = computeSchematicNetLabelCenter({
      anchor_position: anchorSchPort.center,
      anchor_side,
      text,
    })
    const bounds = getAnchoredNetLabelObstacleBounds({
      anchorPosition: anchorSchPort.center,
      anchorSide: anchor_side,
      center,
      text,
    })
    netLabelBoundsBySchematicPortId.set(portId, bounds)
    allNetLabelObstacles.push({
      bounds,
      connectivityKey: placementConnKey,
    })
  }

  const componentObstacles: DetourRoutingObstacles["componentObstacles"] = []
  const siblingPortObstaclesByComponentId = new Map<
    string,
    SiblingPortObstacle[]
  >()
  for (const schematicComponent of db.schematic_component.list()) {
    if (
      schematicSheetId !== undefined &&
      schematicComponent.schematic_sheet_id !== schematicSheetId
    ) {
      continue
    }
    componentObstacles.push({
      schematicComponentId: schematicComponent.schematic_component_id,
      bounds: getBoundFromCenteredRect({
        center: schematicComponent.center,
        width: schematicComponent.size.width,
        height: schematicComponent.size.height,
      }),
    })
    const obstacles: SiblingPortObstacle[] = db.schematic_port
      .list({
        schematic_component_id: schematicComponent.schematic_component_id,
      })
      .map((port) => {
        const schematicPortId = asSchematicPortId(port.schematic_port_id)
        const connectivityKey = port.source_port_id
          ? db.source_port.get(port.source_port_id)
              ?.subcircuit_connectivity_map_key
          : undefined
        const facingDirection = port.facing_direction as
          | FacingDirection
          | undefined
        const stemSegment = stemSegmentBySchematicPortId.get(schematicPortId)
        return {
          schematicPortId,
          sourcePortId: port.source_port_id,
          connectivityKey,
          center: port.center,
          facingDirection,
          stemSegment,
          pinLabelBounds: customSymbolPortIds.has(schematicPortId)
            ? getPinLabelObstacleBounds({
                center: port.center,
                facingDirection,
                stemSegment,
                displayPinLabel: port.display_pin_label,
              })
            : undefined,
          netLabelBounds: netLabelBoundsBySchematicPortId.get(schematicPortId),
        }
      })
    siblingPortObstaclesByComponentId.set(
      schematicComponent.schematic_component_id,
      obstacles,
    )
  }

  const resolveSolvedTraceConnKey = (
    solvedTracePath: NonNullable<typeof traces>[number],
    solvedTraceSchematicPortIds: SchematicPortId[],
  ): string | undefined => {
    const fromUserNetId = userNetIdToConnKey.get(
      String(solvedTracePath.userNetId),
    )
    if (fromUserNetId) return fromUserNetId
    const sourcePortConnKeys = solvedTraceSchematicPortIds
      .map((schematicPortId) => {
        const schematicPort = db.schematic_port.get(schematicPortId)
        const sourcePortId = schematicPort?.source_port_id
        if (!sourcePortId) return undefined
        return db.source_port.get(sourcePortId)?.subcircuit_connectivity_map_key
      })
      .filter((key): key is string => Boolean(key))
    const uniqueSourcePortConnKeys = new Set(sourcePortConnKeys)
    return uniqueSourcePortConnKeys.size === 1
      ? sourcePortConnKeys[0]
      : undefined
  }

  const traceObstacleEntryByRawPoints = new Map<
    Point[],
    DetourRoutingObstacles["traceObstacles"][number]
  >()
  const traceObstacles: DetourRoutingObstacles["traceObstacles"] = []
  for (const existingTrace of db.schematic_trace.list()) {
    if (existingTrace.schematic_sheet_id !== schematicSheetId) continue
    const sourceTrace = existingTrace.source_trace_id
      ? db.source_trace.get(existingTrace.source_trace_id)
      : undefined
    const existingConnKey =
      existingTrace.subcircuit_connectivity_map_key ??
      sourceTrace?.subcircuit_connectivity_map_key
    for (const edge of existingTrace.edges) {
      traceObstacles.push({
        points: [edge.from, edge.to],
        connectivityKey: existingConnKey,
      })
    }
  }
  for (const solvedTracePath of traces ?? []) {
    const rawPts = solvedTracePath?.tracePath as Point[] | undefined
    if (!Array.isArray(rawPts) || rawPts.length < 2) continue
    const portIds = Array.from(new Set(solvedTracePath.pinIds ?? [])).map(
      asSchematicPortId,
    )
    const entry = {
      points: rawPts,
      connectivityKey: resolveSolvedTraceConnKey(solvedTracePath, portIds),
    }
    traceObstacleEntryByRawPoints.set(rawPts, entry)
    traceObstacles.push(entry)
  }

  const detourObstacles: DetourRoutingObstacles = {
    netLabelObstacles: allNetLabelObstacles,
    componentObstacles,
    traceObstacles,
  }

  const droppedTraceMspPairIds = new Set<string>()
  const portsRequiringFallbackNetLabel = new Set<SchematicPortId>()
  const retainedTracePortIds = new Set<SchematicPortId>()

  const pendingTraces: Array<{
    source_trace_id: string
    edges: SchematicTrace["edges"]
    subcircuit_connectivity_map_key?: string
    schematic_sheet_id?: string
    boundarySourceTraceId?: SchematicTrace["source_trace_id"]
  }> = []

  const terminals: SchematicRoutingTerminal[] = []
  const netLabelTerminals: SchematicRoutingTerminal[] = []

  debug(`Traces inside SchematicTraceSolver output: ${(traces ?? []).length}`)

  const connectedPathsByTracePath = new Map<Point[], Point[][]>()
  for (const solvedTracePath of traces ?? []) {
    const uniquePinIds = Array.from(new Set(solvedTracePath.pinIds ?? []))
    const solvedTraceSchematicPortIds = uniquePinIds.map(asSchematicPortId)
    const points = solvedTracePath?.tracePath as Array<{
      x: number
      y: number
    }>
    if (!Array.isArray(points) || points.length < 2) {
      debug(
        `Skipping trace ${solvedTracePath?.pinIds.join(",")} because it has less than 2 points`,
      )
      continue
    }

    let connectedTracePaths = connectedPathsByTracePath.get(points)
    if (!connectedTracePaths) {
      connectedTracePaths = getConnectedSchematicTracePaths({
        tracePath: points,
        sameNetTracePaths: (traces ?? [])
          .filter(
            (trace) =>
              trace.globalConnNetId === solvedTracePath.globalConnNetId,
          )
          .map((trace) => trace.tracePath),
      })
      for (const path of connectedTracePaths) {
        connectedPathsByTracePath.set(path, connectedTracePaths)
      }
    }

    const blockedCustomSymbolPortIds = new Set<SchematicPortId>()
    const snappedPoints =
      extendTraceEndpointsToReachPinsInsideExpandedBoundingBox(
        {
          points,
          schematicPortIds: solvedTraceSchematicPortIds,
          componentBoundsByPortId,
          connectedTracePaths,
          siblingPortObstaclesByComponentId,
          customSymbolPortIds,
          stemSegmentBySchematicPortId,
          detourObstacles,
          blockedCustomSymbolPortIdsOut: blockedCustomSymbolPortIds,
        },
        db,
      )

    const edges: SchematicTrace["edges"] = []
    for (let i = 0; i < snappedPoints.length - 1; i++) {
      edges.push({
        from: { x: snappedPoints[i]!.x, y: snappedPoints[i]!.y },
        to: { x: snappedPoints[i + 1]!.x, y: snappedPoints[i + 1]!.y },
      })
    }

    if (blockedCustomSymbolPortIds.size > 0) {
      const hasUnreachedBlockedPort = [...blockedCustomSymbolPortIds].some(
        (blockedPortId) => {
          const blockedPort = db.schematic_port.get(blockedPortId)
          if (!blockedPort) return false
          const reachedBySnappedEdges = edges.some(
            (edge) =>
              pointToSegmentDistance(blockedPort.center, edge.from, edge.to) <=
              PIN_CONNECTION_DISTANCE_TOLERANCE,
          )
          if (reachedBySnappedEdges) return false
          const reachedBySameNetPath = connectedTracePaths.some((path) =>
            path.some((pt, idx) => {
              const nextPt = path[idx + 1] ?? pt
              return (
                pointToSegmentDistance(blockedPort.center, pt, nextPt) <=
                PIN_CONNECTION_DISTANCE_TOLERANCE
              )
            }),
          )
          return !reachedBySameNetPath
        },
      )

      if (hasUnreachedBlockedPort) {
        const droppedId = String(solvedTracePath?.mspPairId)
        droppedTraceMspPairIds.add(droppedId)
        const obstacleEntry = traceObstacleEntryByRawPoints.get(points)
        if (obstacleEntry) {
          obstacleEntry.points = []
        }
        const allTracePorts = new Set<SchematicPortId>(
          solvedTraceSchematicPortIds,
        )
        if (Array.isArray(solvedTracePath?.pins)) {
          for (const pin of solvedTracePath.pins) {
            if (pin?.pinId) allTracePorts.add(asSchematicPortId(pin.pinId))
          }
        }
        for (const tracePortId of allTracePorts) {
          if (!blockedCustomSymbolPortIds.has(tracePortId)) {
            portsRequiringFallbackNetLabel.add(tracePortId)
          }
        }
        continue
      }
    }

    const obstacleEntry = traceObstacleEntryByRawPoints.get(points)
    if (obstacleEntry) {
      obstacleEntry.points = snappedPoints
    }
    for (const portId of solvedTraceSchematicPortIds) {
      retainedTracePortIds.add(portId)
    }

    const source_trace_id = String(solvedTracePath?.mspPairId)
    let subcircuit_connectivity_map_key: string | undefined
    if (
      Array.isArray(solvedTracePath?.pins) &&
      solvedTracePath.pins.length === 2
    ) {
      const firstPinId = solvedTracePath.pins[0]?.pinId
      const secondPinId = solvedTracePath.pins[1]?.pinId
      const pA = firstPinId ? asSchematicPortId(firstPinId) : undefined
      const pB = secondPinId ? asSchematicPortId(secondPinId) : undefined
      if (pA && pB) {
        // Mark ports as connected on schematic
        const routedSchematicPortIds = new Set([pA, pB])
        for (const routedSchematicPortId of routedSchematicPortIds) {
          retainedTracePortIds.add(routedSchematicPortId)
          db.schematic_port.update(routedSchematicPortId, {
            is_connected: true,
          })
        }

        subcircuit_connectivity_map_key = userNetIdToConnKey.get(
          String(solvedTracePath.userNetId),
        )
      }
    }
    if (!subcircuit_connectivity_map_key) {
      subcircuit_connectivity_map_key = userNetIdToConnKey.get(
        String(solvedTracePath.userNetId),
      )
    }
    if (!subcircuit_connectivity_map_key) {
      const sourcePortConnKeys = solvedTraceSchematicPortIds
        .map((schematicPortId) => {
          const schematicPort = db.schematic_port.get(schematicPortId)
          const sourcePortId = schematicPort?.source_port_id
          if (!sourcePortId) return undefined
          return db.source_port.get(sourcePortId)
            ?.subcircuit_connectivity_map_key
        })
        .filter((key): key is string => Boolean(key))
      const uniqueSourcePortConnKeys = new Set(sourcePortConnKeys)
      if (uniqueSourcePortConnKeys.size === 1) {
        subcircuit_connectivity_map_key = sourcePortConnKeys[0]
      }
    }

    if (subcircuit_connectivity_map_key) {
      for (const schematicPortId of solvedTraceSchematicPortIds) {
        const schematicPort = db.schematic_port.get(schematicPortId)
        if (!schematicPort) continue
        const portTerminal = {
          position: schematicPort.center,
          connectivityKey: subcircuit_connectivity_map_key,
        }
        terminals.push(portTerminal)
        // The pipeline's normalized input contains the actual routing
        // terminals, including pins projected out of custom symbol bodies.
        // A trace that stops at such a projected pin never touches
        // schematic_port.center, so the projected pin is its terminal. When
        // the real-pin stub added above continues to schematic_port.center,
        // the projected pin is only a point on the trace.
        // Both positions are circuit-world mm, +X right and +Y up.
        const routedPin = routedPinBySchematicPortId.get(schematicPortId)
        const traceReachesPort = edges.some(
          (edge) =>
            pointToSegmentDistance(schematicPort.center, edge.from, edge.to) <=
            PIN_CONNECTION_DISTANCE_TOLERANCE,
        )
        if (routedPin && !traceReachesPort) {
          terminals.push({
            position: { x: routedPin.x, y: routedPin.y },
            connectivityKey: subcircuit_connectivity_map_key,
          })
        }
        if (schematicPortIdsWithPreExistingNetLabels.has(schematicPortId)) {
          netLabelTerminals.push(portTerminal)
        }
      }
    }

    // Solver traces belong to the sheet shared by their endpoint ports.
    const endpointSchematicSheetIds = new Set(
      solvedTraceSchematicPortIds
        .map(
          (schematicPortId) =>
            db.schematic_port.get(schematicPortId)?.schematic_sheet_id,
        )
        .filter((sheetId): sheetId is string => Boolean(sheetId)),
    )
    let schematicSheetId: string | undefined
    if (endpointSchematicSheetIds.size === 1) {
      schematicSheetId = endpointSchematicSheetIds.values().next().value
    } else if (endpointSchematicSheetIds.size === 0) {
      schematicSheetId = group._resolveSchematicSheetId()
    }

    const boundarySourceTraceId = solvedTraceSchematicPortIds.some(
      (id) => db.schematic_port.get(id)?.boundary_position,
    )
      ? args.sourceTraceIdByPinPairKey?.get(
          [...solvedTraceSchematicPortIds].sort().join("::"),
        )
      : undefined
    pendingTraces.push({
      boundarySourceTraceId,
      source_trace_id,
      edges,
      subcircuit_connectivity_map_key,
      schematic_sheet_id: schematicSheetId,
    })
  }

  debug(
    `Applying ${pendingTraces.length} traces from SchematicTraceSolver output`,
  )

  const existingTraces = db.schematic_trace
    .list()
    .filter((trace) => trace.schematic_sheet_id === schematicSheetId)
  // Preserve solver label connectors that will still be rendered. Placements
  // covered by a fixed label are omitted by applyNetLabelPlacements as well.
  for (const placement of netLabelPlacements) {
    if (
      placement.pinIds.some((pinId) =>
        schematicPortIdsWithPreExistingNetLabels.has(asSchematicPortId(pinId)),
      )
    )
      continue
    const userNetId = solver
      .mspConnectionPairSolver!.globalConnMap.getIdsConnectedToNet(
        placement.globalConnNetId,
      )
      .find((netId) => userNetIdToConnKey.has(netId))
    const connectivityKey = userNetId
      ? userNetIdToConnKey.get(userNetId)
      : undefined
    if (connectivityKey)
      terminals.push({ position: placement.anchorPoint, connectivityKey })
  }
  // An inline annotation still needs its host wire even when fixed labels
  // already connect both ends electrically. Preserve the exact solver trace
  // identified by the placement so its text cannot be left floating.
  const inlineNetLabelTraceIds = new Set(
    (
      solver.inlineNetLabelSolver?.getOutput().inlineNetLabelPlacements ?? []
    ).flatMap((placement) =>
      placement.mspPairId ? [placement.mspPairId] : [],
    ),
  )
  const retainedTraces = removeRedundantTracesToNetLabels({
    traces: pendingTraces,
    existingTraces,
    netLabelTerminals,
    terminals,
    inlineNetLabelTraces: new Set(
      pendingTraces.filter((trace) =>
        inlineNetLabelTraceIds.has(trace.source_trace_id),
      ),
    ),
  })

  const existingTracesForJunctions: Array<{
    schematic_trace_id: string
    source_trace_id: string
    edges: SchematicTrace["edges"]
    connectivity_key?: string
  }> = []
  for (const t of existingTraces) {
    if (t.edges.length === 0) continue
    const sourceTrace = t.source_trace_id
      ? db.source_trace.get(t.source_trace_id)
      : undefined
    existingTracesForJunctions.push({
      schematic_trace_id: t.schematic_trace_id,
      source_trace_id: t.source_trace_id ?? t.schematic_trace_id,
      edges: t.edges,
      connectivity_key:
        t.subcircuit_connectivity_map_key ??
        sourceTrace?.subcircuit_connectivity_map_key,
    })
  }
  // Include fixed label wires: the solver wire that used to overlap them may
  // have been removed, but crossings with other nets still need visible hops.
  const withCrossings = computeCrossings([
    ...retainedTraces.map((trace) => ({
      source_trace_id: trace.source_trace_id,
      edges: trace.edges,
      connectivity_key: trace.subcircuit_connectivity_map_key,
    })),
    ...existingTracesForJunctions,
  ])
  const tracesWithTrimmedCrossingOverlaps =
    removeOverlappingSameNetCrossingSegments(withCrossings)
  const visibleTraces = tracesWithTrimmedCrossingOverlaps.slice(
    0,
    retainedTraces.length,
  )
  const visibleExistingTraces = tracesWithTrimmedCrossingOverlaps.slice(
    retainedTraces.length,
  )

  for (const trace of visibleExistingTraces) {
    if (!trace.schematic_trace_id) continue
    db.schematic_trace.update(trace.schematic_trace_id, {
      edges: trace.edges,
    })
  }

  const junctionsById = computeJunctions([
    ...visibleTraces,
    ...visibleExistingTraces,
  ])

  for (const t of visibleTraces) {
    const pendingTrace = pendingTraces.find(
      (pendingTrace) => pendingTrace.source_trace_id === t.source_trace_id,
    )
    let traceSchematicSheetId = schematicSheetId
    if (pendingTrace?.schematic_sheet_id) {
      traceSchematicSheetId = pendingTrace.schematic_sheet_id
    }
    db.schematic_trace.insert({
      source_trace_id: pendingTrace?.boundarySourceTraceId ?? t.source_trace_id,
      edges: t.edges,
      junctions: junctionsById[t.source_trace_id] ?? [],
      subcircuit_connectivity_map_key:
        pendingTrace?.subcircuit_connectivity_map_key,
      schematic_sheet_id: traceSchematicSheetId,
    })
  }

  return {
    droppedTraceMspPairIds,
    portsRequiringFallbackNetLabel,
    retainedTracePortIds,
  }
}
