import {
  pointToSegmentDistance,
  segmentToSegmentMinDistance,
} from "@tscircuit/math-utils"
import type { PcbPort, Point } from "circuit-json"
import Flatbush from "flatbush"
import type {
  SimpleRouteConnection,
  SimpleRouteJson,
} from "lib/utils/autorouting/SimpleRouteJson"
import { getSrjPointLayers } from "lib/utils/autorouting/compare-srj-points"
import { getAutoroutedViaLayers } from "lib/utils/getViaSpanLayers"
import { getRoutePointEndpoint } from "lib/utils/pcb-trace-route-point-utils"
import type { SavedPcbTracePath } from "./get-saved-pcb-trace-path-transform"

type BoardStack = Pick<
  SimpleRouteJson,
  "layerCount" | "allowBlindAndBuriedVias"
>
type SavedRoute = SavedPcbTracePath["route"]
type CopperContact = Point & { layers: readonly string[]; radius?: number }
type CopperSegment = {
  start: Point
  end: Point
  layer: string
  node: number
  radius?: number
}

export const SAVED_ROUTE_CONTACT_TOLERANCE = 1e-4

// A constant-width wire sweeps a disk along its centerline. A taper has
// no single radius, so retain the centerline check for those segments.
export function getSavedWireRadius(
  start: SavedRoute[number],
  end: SavedRoute[number],
) {
  if (start.route_type === "wire")
    return start.width_interpolation_mode ? undefined : start.width / 2
  if (end.route_type === "wire") return end.width / 2
}

export function getSavedRoutePointLayers(
  point: SavedRoute[number],
  board: BoardStack,
) {
  if (point.route_type === "through_pad")
    return [...new Set([point.start_layer, point.end_layer])]
  return point.route_type === "wire"
    ? [point.layer]
    : getAutoroutedViaLayers({
        fromLayer: point.from_layer,
        toLayer: point.to_layer,
        layerCount: board.layerCount,
        allowBlindAndBuriedVias: board.allowBlindAndBuriedVias,
      })
}

export function getSavedPhaseRouteContacts(
  routes: readonly SavedRoute[],
  input: SimpleRouteJson,
  getPcbPort: (id: PcbPort["pcb_port_id"]) => PcbPort | null | undefined,
) {
  const terminals = input.connections.flatMap((connection) =>
    connection.pointsToConnect.map((point) => ({
      connection,
      point,
      x: point.x,
      y: point.y,
      layers:
        (point.pcb_port_id && getPcbPort(point.pcb_port_id)?.layers) ||
        getSrjPointLayers(point),
    })),
  )
  const contacts = getSavedRouteContacts(routes, terminals, input)
  const terminalsByComponent = new Map<number, (typeof terminals)[number][]>()
  const componentsByConnection = new Map<SimpleRouteConnection, Set<number>>()
  for (const [index, terminal] of terminals.entries()) {
    const component = contacts.terminalComponents[index]!
    const connectedTerminals = terminalsByComponent.get(component) ?? []
    connectedTerminals.push(terminal)
    terminalsByComponent.set(component, connectedTerminals)
    const components =
      componentsByConnection.get(terminal.connection) ?? new Set()
    components.add(component)
    componentsByConnection.set(terminal.connection, components)
  }
  return {
    routeComponents: contacts.routeComponents,
    isEndpointConnected: contacts.isEndpointConnected,
    componentsByConnection,
    getRouteTerminals(routeIndex: number) {
      return (
        terminalsByComponent.get(contacts.routeComponents[routeIndex]!) ?? []
      )
    },
  }
}

/**
 * Find physical contacts in board-world mm (+X right, +Y up, +Z above).
 * Each route is already continuous through its declared layer transitions.
 * Wires touch where their copper overlaps on a shared layer. Vias and
 * plated ports join the layers they occupy.
 */
export function getSavedRouteContacts(
  routes: readonly SavedRoute[],
  terminals: readonly CopperContact[],
  board: BoardStack,
) {
  const segments: CopperSegment[] = []
  for (const [node, route] of routes.entries()) {
    for (const [index, point] of route.entries()) {
      const end = getRoutePointEndpoint(point, "end")
      if (point.route_type !== "wire") {
        let start: Point
        if (point.route_type === "through_pad") {
          start = point.start
        } else {
          start = point
        }
        for (const layer of getSavedRoutePointLayers(point, board)) {
          segments.push({ start, end, layer, node })
        }
      }
      const next = route[index + 1]
      if (next) {
        let nextStart: Point
        if (next.route_type === "through_pad") {
          nextStart = next.start
        } else {
          nextStart = next
        }
        segments.push({
          start: end,
          end: nextStart,
          layer: end.layer,
          node,
          radius: getSavedWireRadius(point, next),
        })
      }
    }
  }
  for (const [index, point] of terminals.entries()) {
    for (const layer of point.layers) {
      segments.push({
        start: point,
        end: point,
        layer,
        node: routes.length + index,
      })
    }
  }

  const tolerance = SAVED_ROUTE_CONTACT_TOLERANCE
  // Only expand wire-to-wire contacts. Keep terminal and via checks unchanged.
  const contactDistance = (a?: number, b?: number) =>
    a === undefined || b === undefined ? tolerance : a + b + tolerance
  const bounds = (start: Point, end: Point, radius = 0) =>
    [
      Math.min(start.x, end.x) - radius - tolerance,
      Math.min(start.y, end.y) - radius - tolerance,
      Math.max(start.x, end.x) + radius + tolerance,
      Math.max(start.y, end.y) + radius + tolerance,
    ] as const
  const index = segments.length > 0 ? new Flatbush(segments.length) : null
  if (index) {
    for (const { start, end, radius } of segments)
      index.add(...bounds(start, end, radius))
    index.finish()
  }

  const parents = Array.from(
    { length: routes.length + terminals.length },
    (_, node) => node,
  )
  const component = (node: number) => {
    while (parents[node] !== node) {
      parents[node] = parents[parents[node]!]!
      node = parents[node]!
    }
    return node
  }
  for (const [
    segmentIndex,
    { start, end, layer, node, radius },
  ] of segments.entries()) {
    for (const candidateIndex of index!.search(...bounds(start, end, radius))) {
      if (candidateIndex <= segmentIndex) continue
      const candidate = segments[candidateIndex]!
      if (candidate.layer !== layer) continue
      const a = component(node)
      const b = component(candidate.node)
      if (
        a !== b &&
        segmentToSegmentMinDistance(
          start,
          end,
          candidate.start,
          candidate.end,
        ) <= contactDistance(radius, candidate.radius)
      ) {
        parents[a] = b
      }
    }
  }

  return {
    routeComponents: routes.map((_, index) => component(index)),
    terminalComponents: terminals.map((_, index) =>
      component(routes.length + index),
    ),
    isEndpointConnected(routeIndex: number, point: CopperContact) {
      const candidates =
        index?.search(...bounds(point, point, point.radius)) ?? []
      return candidates.some((i) => {
        const { start, end, layer, node, radius } = segments[i]!
        return (
          node !== routeIndex &&
          point.layers.includes(layer) &&
          pointToSegmentDistance(point, start, end) <=
            contactDistance(point.radius, radius)
        )
      })
    },
  }
}
