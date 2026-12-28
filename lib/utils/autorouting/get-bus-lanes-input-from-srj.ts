import type {
  Connection as BusLanesConnection,
  SimpleRouteJson as BusLanesInput,
  Terminal as BusLanesTerminal,
  Trace as BusLanesTrace,
} from "@tscircuit/bus-lanes-solver"
import { DEFAULT_VIA_LENGTH } from "../../components/primitive-components/Trace/trace-utils/compute-trace-length"
import type {
  Obstacle,
  SimpleRouteConnection,
  SimpleRouteJson,
  SingleLayerConnectionPoint,
} from "./SimpleRouteJson"
import { getBusLanesLengthMatchingBuses } from "./get-bus-lanes-length-matching-buses"

function pointInsideObstacle(
  point: { x: number; y: number },
  obstacle: Obstacle,
): boolean {
  const angle = -((obstacle.ccwRotationDegrees ?? 0) * Math.PI) / 180
  const dx = point.x - obstacle.center.x
  const dy = point.y - obstacle.center.y
  if (obstacle.shape === "circle") {
    return Math.hypot(dx, dy) <= obstacle.width / 2 + 1e-6
  }
  const rx = dx * Math.cos(angle) - dy * Math.sin(angle)
  const ry = dx * Math.sin(angle) + dy * Math.cos(angle)
  return (
    Math.abs(rx) <= obstacle.width / 2 + 1e-6 &&
    Math.abs(ry) <= obstacle.height / 2 + 1e-6
  )
}

function getMatchingThroughHoleObstacle(
  input: SimpleRouteJson,
  connection: SimpleRouteConnection,
  point: SingleLayerConnectionPoint,
): Obstacle | undefined {
  const owners = new Set(
    [
      connection.name,
      connection.source_trace_id,
      connection.netConnectionName,
      point.pointId,
      point.pcb_port_id,
    ].filter((owner): owner is string => Boolean(owner)),
  )
  return input.obstacles.find(
    (obstacle) =>
      Boolean(obstacle.componentId) &&
      !obstacle.isCopperPour &&
      !obstacle.isNonPlatedHole &&
      obstacle.layers.length > 1 &&
      obstacle.connectedTo.some((id) => owners.has(id)) &&
      pointInsideObstacle(point, obstacle),
  )
}

function hasExistingSuppliedTraceAtPoint(
  traces: readonly BusLanesTrace[],
  connection: SimpleRouteConnection,
  point: { x: number; y: number },
): boolean {
  for (const trace of traces) {
    if (
      trace.connection_name !== connection.name &&
      (connection.source_trace_id === undefined ||
        trace.source_trace_id !== connection.source_trace_id)
    ) {
      continue
    }
    for (const seg of trace.route) {
      if (Math.hypot(seg.x - point.x, seg.y - point.y) <= 1e-6) {
        return true
      }
    }
  }
  return false
}

function getPreferredBusLayerForConnection(
  input: SimpleRouteJson,
  connectionName: string,
): string | undefined {
  for (const bus of input.buses ?? []) {
    if (!bus.connectionNames.includes(connectionName)) continue
    if (bus.preferredLayer) return bus.preferredLayer
    if (bus.allowedLayers?.length === 1) return bus.allowedLayers[0]
  }
  return undefined
}

function mapConnectionTerminalsForBusLanes(
  input: SimpleRouteJson,
  connection: SimpleRouteConnection,
  suppliedBarrels: BusLanesTrace[],
  occupiedTraceIds: Set<string | undefined>,
): BusLanesConnection {
  const padsByIndex = connection.pointsToConnect.map((point) =>
    getMatchingThroughHoleObstacle(input, connection, point),
  )
  const singleSurfaceLayers = new Set(
    connection.pointsToConnect
      .filter((_, idx) => !padsByIndex[idx])
      .map((point) => point.layer),
  )
  const commonSingleSurfaceLayer =
    singleSurfaceLayers.size === 1 ? [...singleSurfaceLayers][0] : undefined
  const preferredBusLayer = getPreferredBusLayerForConnection(
    input,
    connection.name,
  )

  const pointsToConnect: BusLanesTerminal[] = connection.pointsToConnect.map(
    (point, idx) => {
      const pad = padsByIndex[idx]
      if (!pad) return point
      const padLayers = [...pad.layers]

      const resolvedLayer =
        preferredBusLayer && padLayers.includes(preferredBusLayer)
          ? preferredBusLayer
          : commonSingleSurfaceLayer &&
              padLayers.includes(commonSingleSurfaceLayer)
            ? commonSingleSurfaceLayer
            : padLayers.includes(point.layer)
              ? point.layer
              : padLayers[0]!

      if (
        !hasExistingSuppliedTraceAtPoint(suppliedBarrels, connection, point)
      ) {
        // Register the plated through-hole barrel as a supplied multi-layer
        // terminal transition so bus_lanes knows all barrel layers are already
        // electrically connected without drilling an extra escape via.
        let barrelTraceId = `${connection.name}_pth_${idx}`
        let suffix = 1
        while (occupiedTraceIds.has(barrelTraceId)) {
          barrelTraceId = `${connection.name}_pth_${idx}_${suffix++}`
        }
        occupiedTraceIds.add(barrelTraceId)
        const holeDiameter = Math.min(
          input.minViaHoleDiameter ?? 0.3,
          Math.min(pad.width, pad.height) * 0.5,
        )
        const padDiameter = Math.max(
          holeDiameter,
          Math.min(pad.width, pad.height),
        )
        suppliedBarrels.push({
          type: "pcb_trace",
          pcb_trace_id: barrelTraceId,
          connection_name: connection.name,
          source_trace_id: connection.source_trace_id,
          connectsTo: point.pcb_port_id ? [point.pcb_port_id] : undefined,
          route: [
            {
              route_type: "via",
              x: point.x,
              y: point.y,
              from_layer: resolvedLayer,
              to_layer: resolvedLayer,
              layers: padLayers,
              via_diameter: padDiameter,
              via_hole_diameter: holeDiameter,
            },
          ],
        })
      }

      return {
        ...point,
        layer: resolvedLayer,
        layers: padLayers,
      }
    },
  )

  return {
    ...connection,
    pointsToConnect,
  }
}

/** Builds the bus solver's fixed-copper view in board-world millimetres
 * (+X right, +Y up). A through-obstacle passage already conducts between
 * layers through its supplied obstacle; it must not become a new drilled via.
 * Keep its planar projection on the entry layer and split at the layer change.
 * These fragments are input to the solver only, never replacement PCB traces.
 */
export function getBusLanesInputFromSrj(input: SimpleRouteJson): BusLanesInput {
  const traces: BusLanesTrace[] = []
  const occupiedTraceIds = new Set(
    input.traces?.map((trace) => trace.pcb_trace_id),
  )
  for (const trace of input.traces ?? []) {
    let route: BusLanesTrace["route"] = []
    let fragmentIndex = 0
    const flushFragment = (): void => {
      if (!route.length) return
      let pcbTraceId = trace.pcb_trace_id
      if (fragmentIndex > 0) {
        do {
          pcbTraceId = `${trace.pcb_trace_id}_bus_fragment_${fragmentIndex++}`
        } while (occupiedTraceIds.has(pcbTraceId))
      } else {
        fragmentIndex++
      }
      occupiedTraceIds.add(pcbTraceId)
      traces.push({ ...trace, pcb_trace_id: pcbTraceId, route })
      route = []
    }
    for (const segment of trace.route) {
      if (segment.route_type === "jumper") {
        throw new Error(
          "Bus lanes routing does not support supplied jumper copper",
        )
      }
      if (segment.route_type !== "through_obstacle") {
        route.push(segment)
        continue
      }
      route.push(
        {
          route_type: "wire",
          ...segment.start,
          layer: segment.from_layer,
          width: segment.width,
        },
        {
          route_type: "wire",
          ...segment.end,
          layer: segment.from_layer,
          width: segment.width,
        },
      )
      flushFragment()
      route.push({
        route_type: "wire",
        ...segment.end,
        layer: segment.to_layer,
        width: segment.width,
      })
    }
    flushFragment()
  }
  const connections = input.connections.map((connection) =>
    mapConnectionTerminalsForBusLanes(
      input,
      connection,
      traces,
      occupiedTraceIds,
    ),
  )
  const routingInput: BusLanesInput = { ...input, connections, traces }
  return {
    ...routingInput,
    ...(!input.layerDepths && { estimatedViaLength: DEFAULT_VIA_LENGTH }),
    buses: input.buses?.flatMap((bus) =>
      getBusLanesLengthMatchingBuses(bus, routingInput),
    ),
  }
}
