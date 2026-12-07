import { getAutoroutedViaLayers } from "lib/utils/getViaSpanLayers"
import type { LayerRef } from "circuit-json"
import { getBusLanesLengthMatchingBuses } from "./get-bus-lanes-length-matching-buses"
import type {
  SimpleRouteJson as BusLanesInput,
  Trace as BusLanesTrace,
  Terminal as BusLanesTerminal,
} from "@tscircuit/bus-lanes-solver"
import type { SimpleRouteJson } from "./SimpleRouteJson"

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
  const routingInput = { ...input, traces }
  return {
    ...routingInput,
    connections: input.connections.map((connection) => ({
      ...connection,
      pointsToConnect: connection.pointsToConnect.map(
        (point): BusLanesTerminal => {
          const pointId = point.pointId
          if (point.pcb_port_id || !pointId || point.terminalVia) return point
          const fixedEscape = input.traces?.find(
            (trace) =>
              trace.isFixed &&
              trace.connection_name === connection.name &&
              trace.connectsTo?.includes(pointId) &&
              trace.route.some(
                (part) =>
                  part.route_type === "via" &&
                  Math.hypot(part.x - point.x, part.y - point.y) < 1e-6,
              ),
          )
          const via = fixedEscape?.route.find(
            (part) =>
              part.route_type === "via" &&
              Math.hypot(part.x - point.x, part.y - point.y) < 1e-6,
          )
          if (!via || via.route_type !== "via") return point
          const layers = getAutoroutedViaLayers({
            fromLayer: via.from_layer as LayerRef,
            toLayer: via.to_layer as LayerRef,
            physicalLayers: via.layers as LayerRef[] | undefined,
            layerCount: input.layerCount,
            allowBlindAndBuriedVias: input.allowBlindAndBuriedVias,
          })
          if (!layers.includes(point.layer as LayerRef)) {
            throw new Error(
              "A bus handoff is outside its existing via’s copper layers",
            )
          }
          return { ...point, layers }
        },
      ),
    })),
    buses: input.buses?.flatMap((bus) =>
      getBusLanesLengthMatchingBuses(bus, routingInput),
    ),
  }
}
