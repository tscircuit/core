import {
  resolveSavedTraceRouteWidths,
  getSavedTraceViaContactWidths,
} from "lib/utils/autorouting/resolve-saved-trace-route-widths"
import { getViaBoardLayers } from "lib/utils/getViaSpanLayers"
import { getSrjThroughObstacleFromPcb } from "lib/utils/autorouting/getPreservedRoutedSubcircuitTraces"
import {
  getRoutePointEndpoint,
  transformPcbTraceRoute,
} from "lib/utils/pcb-trace-route-point-utils"
import { applyToPoint, compose, translate } from "transformation-matrix"
import type {
  SimpleRouteJson,
  SimpleRouteConnection,
  SimplifiedPcbTrace,
} from "lib/utils/autorouting/SimpleRouteJson"
import { SAVED_ROUTE_CONTACT_TOLERANCE } from "../Group/get-saved-route-contacts"
import type { Breakout } from "./Breakout"
import { SavedFanoutPoint } from "./SavedFanoutPoint"

/**
 * Convert saved fanout-local points to board-world points in mm (+X right,
 * +Y up, +Z above, right-handed). The exit's actual layout position supplies
 * translation; its primitive transform supplies rotation and reflection.
 * Layers are physical board layers and are preserved.
 */
export function getSavedFanoutTraces(
  breakout: Breakout,
  input: SimpleRouteJson,
): SimplifiedPcbTrace[] {
  const { db } = breakout.root!
  const boardLayers = getViaBoardLayers(input.layerCount)
  const coveredConnections = new Set<SimpleRouteConnection>()
  const exits = breakout.children.filter(
    (child) => child instanceof SavedFanoutPoint,
  )
  const traces = (breakout._parsedProps.pcbTracePaths ?? []).map(
    (path, pathIndex) => {
      for (const point of path.route) {
        if (
          !boardLayers.includes(getRoutePointEndpoint(point, "start").layer) ||
          !boardLayers.includes(getRoutePointEndpoint(point, "end").layer)
        ) {
          throw new Error(
            `Saved fanout path "${path.connection}" uses a layer unavailable on this board`,
          )
        }
      }
      const exit = exits[pathIndex]!
      const port = exit.matchedPort!
      const connection = input.connections.find((connection) =>
        connection.pointsToConnect.some(
          (point) => point.pcb_port_id === port.pcb_port_id,
        ),
      )
      if (!connection)
        throw new Error(
          `No fanout connection for saved path "${path.connection}"`,
        )
      const pcbExit = db.pcb_breakout_point.get(exit.pcb_breakout_point_id!)!
      const localExit = getRoutePointEndpoint(path.route.at(-1)!, "end")
      // PrimitiveComponent._computePcbGlobalTransformBeforeLayout composes the
      // parent transform, any footprint reflection, and the point's placement.
      const transform = compose(
        exit._computePcbGlobalTransformBeforeLayout(),
        translate(-localExit.x, -localExit.y),
      )
      const originalExit = applyToPoint(transform, localExit)
      const route = transformPcbTraceRoute(
        resolveSavedTraceRouteWidths(path.route),
        (point) => {
          const position = applyToPoint(transform, point)
          return {
            x: position.x + pcbExit.x - originalExit.x,
            y: position.y + pcbExit.y - originalExit.y,
          }
        },
      )
      const first = route[0]!
      const start = getRoutePointEndpoint(first, "start")
      const portPosition = port._getGlobalPcbPositionAfterLayout()
      if (
        Math.hypot(start.x - portPosition.x, start.y - portPosition.y) > 1e-4 ||
        !port.getAvailablePcbLayers().includes(start.layer)
      ) {
        throw new Error(
          `Saved fanout path "${path.connection}" must start at its PCB port on an available layer`,
        )
      }
      if (first.route_type === "via" && !input.allowViaInPad) {
        throw new Error(
          `Saved fanout path "${path.connection}" starts with a via at a pad; enable allowViaInPad`,
        )
      }
      const last = route.at(-1)!
      const endpoints = [start, getRoutePointEndpoint(last, "end")]
      if (
        connection.pointsToConnect.some(
          (point) =>
            !endpoints.some(
              (endpoint) =>
                Math.hypot(point.x - endpoint.x, point.y - endpoint.y) < 1e-4 &&
                point.layer === endpoint.layer,
            ),
        )
      )
        throw new Error(
          `Saved fanout path "${path.connection}" does not cover its connection endpoints`,
        )
      // Explicit wire contacts keep Circuit JSON connectivity checks aware of
      // pad, interior, and exit layers without duplicating existing contacts.
      const normalizedRoute = route.flatMap(
        (point, index): SimplifiedPcbTrace["route"] => {
          if (point.route_type === "through_pad")
            return [getSrjThroughObstacleFromPcb(point)]
          if (point.route_type !== "via") return [point]
          const { fromWidth, toWidth } = getSavedTraceViaContactWidths(
            route,
            index,
            input.minTraceWidth,
          )
          const arrival = {
            route_type: "wire" as const,
            x: point.x,
            y: point.y,
            layer: point.to_layer,
            width: toWidth,
          }
          const hasWireContact = (
            neighbor: (typeof route)[number] | undefined,
            layer: string,
          ) =>
            neighbor?.route_type === "wire" &&
            neighbor.layer === layer &&
            Math.hypot(neighbor.x - point.x, neighbor.y - point.y) <=
              SAVED_ROUTE_CONTACT_TOLERANCE
          const prev = route[index - 1]
          const hasPrevViaContact =
            prev?.route_type === "via" &&
            prev.to_layer === point.from_layer &&
            Math.hypot(prev.x - point.x, prev.y - point.y) <=
              SAVED_ROUTE_CONTACT_TOLERANCE
          return [
            ...(hasWireContact(prev, point.from_layer) || hasPrevViaContact
              ? []
              : [{ ...arrival, layer: point.from_layer, width: fromWidth }]),
            point,
            ...(hasWireContact(route[index + 1], point.to_layer)
              ? []
              : [arrival]),
            // A coincident wire pair represents the contact on the exit layer
            // for consumers that build connectivity from wire segments.
            ...(index === route.length - 1 ? [{ ...arrival }] : []),
          ]
        },
      )
      coveredConnections.add(connection)
      return {
        type: "pcb_trace" as const,
        pcb_trace_id: `saved_fanout_${breakout.pcb_group_id}_${pathIndex}`,
        connection_name: connection.name,
        source_trace_id: connection.source_trace_id,
        connectsTo: [
          connection.source_trace_id,
          ...connection.pointsToConnect.map((point) => point.pointId),
        ].filter((id): id is string => Boolean(id)),
        route: normalizedRoute,
      }
    },
  )
  const missing = input.connections.filter(
    (connection) => !coveredConnections.has(connection),
  )
  if (missing.length)
    throw new Error(
      `pcbTracePaths must cover every fanout connection; missing: ${missing.map((connection) => connection.name).join(", ")}`,
    )
  return traces
}
