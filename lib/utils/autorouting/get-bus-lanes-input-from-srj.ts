import { getBusLanesLengthMatchingBuses } from "./get-bus-lanes-length-matching-buses"
import { getViaBoardLayers } from "../getViaSpanLayers"
import type {
  Connection as BusLanesConnection,
  SimpleRouteJson as BusLanesInput,
  Terminal as BusLanesTerminal,
  Trace as BusLanesTrace,
} from "@tscircuit/bus-lanes-solver"
import type { Obstacle, SimpleRouteJson } from "./SimpleRouteJson"

const POINT_IN_OBSTACLE_EPSILON = 1e-6

const isPointInsideObstacle = (
  point: { x: number; y: number },
  obstacle: Obstacle,
): boolean => {
  const dx = point.x - obstacle.center.x
  const dy = point.y - obstacle.center.y
  if (obstacle.shape === "circle") {
    return Math.hypot(dx, dy) <= obstacle.width / 2 + POINT_IN_OBSTACLE_EPSILON
  }
  const angle = (-(obstacle.ccwRotationDegrees ?? 0) * Math.PI) / 180
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const rx = dx * cos - dy * sin
  const ry = dx * sin + dy * cos
  return (
    Math.abs(rx) <= obstacle.width / 2 + POINT_IN_OBSTACLE_EPSILON &&
    Math.abs(ry) <= obstacle.height / 2 + POINT_IN_OBSTACLE_EPSILON
  )
}

const getMultilayerTerminalLayers = ({
  point,
  obstacles,
  boardLayers,
}: {
  point: BusLanesTerminal
  obstacles: Obstacle[]
  boardLayers: Set<string>
}): string[] | undefined => {
  const portId = point.pcb_port_id
  const pointId = point.pointId
  if (!portId && !pointId) return undefined

  const matchedLayers = new Set<string>()
  for (const obstacle of obstacles) {
    if (obstacle.isNonPlatedHole) continue
    if (obstacle.layers.length < 2) continue
    if (!obstacle.layers.includes(point.layer)) continue
    const matchesTerminal = portId
      ? obstacle.circuitJsonMetadata?.pcb_port_id === portId ||
        obstacle.connectedTo.includes(portId)
      : Boolean(
          pointId &&
            obstacle.componentId &&
            obstacle.connectedTo.includes(pointId),
        )
    if (!matchesTerminal) continue
    if (!isPointInsideObstacle(point, obstacle)) continue
    for (const layer of obstacle.layers) {
      if (boardLayers.has(layer)) {
        matchedLayers.add(layer)
      }
    }
  }

  if (matchedLayers.size < 2 || !matchedLayers.has(point.layer)) {
    return undefined
  }
  return [...boardLayers].filter((layer) => matchedLayers.has(layer))
}

/** Builds the bus solver's fixed-copper view in board-world millimetres
 * (+X right, +Y up). A through-obstacle passage already conducts between
 * layers through its supplied obstacle; it must not become a new drilled via.
 * Keep its planar projection on the entry layer and split at the layer change.
 * Through-hole pad terminals expose every copper layer spanned by their
 * plated-hole obstacle so bus routing can enter them on any connected layer
 * without inserting redundant vias.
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

  const boardLayers = new Set<string>(getViaBoardLayers(input.layerCount))
  const connections: BusLanesConnection[] = input.connections.map(
    (connection) => ({
      ...connection,
      pointsToConnect: connection.pointsToConnect.map((point) => {
        const layers = getMultilayerTerminalLayers({
          point,
          obstacles: input.obstacles,
          boardLayers,
        })
        return layers ? { ...point, layers } : point
      }),
    }),
  )

  const routingInput: BusLanesInput = { ...input, connections, traces }
  return {
    ...routingInput,
    buses: input.buses?.flatMap((bus) =>
      getBusLanesLengthMatchingBuses(bus, routingInput),
    ),
  }
}
