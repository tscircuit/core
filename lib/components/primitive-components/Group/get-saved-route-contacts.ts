import { Point as GeometryPoint } from "@flatten-js/core"
import {
  type CircuitJsonUtilObjects,
  getSmtPadPolygon,
} from "@tscircuit/circuit-json-util"
import {
  pointToSegmentDistance,
  segmentToSegmentMinDistance,
} from "@tscircuit/math-utils"
import type { PcbPort, PcbSmtPad, Point } from "circuit-json"
import Flatbush from "flatbush"
import type {
  SimpleRouteConnection,
  SimpleRouteJson,
} from "lib/utils/autorouting/SimpleRouteJson"
import { getAutoroutedViaLayers } from "lib/utils/getViaSpanLayers"
import { getRoutePointEndpoint } from "lib/utils/pcb-trace-route-point-utils"
import type { SavedPcbTracePath } from "./get-saved-pcb-trace-path-transform"

type BoardStack = Pick<
  SimpleRouteJson,
  "layerCount" | "allowBlindAndBuriedVias"
>
type SavedRoute = SavedPcbTracePath["route"]
type CopperContact = Point & {
  layers: readonly string[]
  pcb_port_id?: PcbPort["pcb_port_id"]
}
type CopperSegment = { start: Point; end: Point; layer: string; node: number }

export const SAVED_ROUTE_CONTACT_TOLERANCE = 1e-4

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
  db: CircuitJsonUtilObjects | undefined,
) {
  const terminals = input.connections.flatMap((connection) =>
    connection.pointsToConnect.map((point) => ({
      connection,
      point,
      pcb_port_id: point.pcb_port_id,
      x: point.x,
      y: point.y,
      layers: (point.pcb_port_id &&
        db?.pcb_port.get(point.pcb_port_id)?.layers) || [point.layer],
    })),
  )
  const contacts = getSavedRouteContacts(
    routes,
    terminals,
    input,
    db?.pcb_smtpad.list() ?? [],
  )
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
 * Wires touch on a shared layer at their centrelines; vias and plated ports
 * join the layers they occupy.
 */
export function getSavedRouteContacts(
  routes: readonly SavedRoute[],
  terminals: readonly CopperContact[],
  board: BoardStack,
  pads: readonly PcbSmtPad[],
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

  addPadEndpointContacts(segments, routes, terminals, pads)

  const tolerance = SAVED_ROUTE_CONTACT_TOLERANCE
  const bounds = (start: Point, end: Point) =>
    [
      Math.min(start.x, end.x) - tolerance,
      Math.min(start.y, end.y) - tolerance,
      Math.max(start.x, end.x) + tolerance,
      Math.max(start.y, end.y) + tolerance,
    ] as const
  const index = segments.length > 0 ? new Flatbush(segments.length) : null
  if (index) {
    for (const { start, end } of segments) index.add(...bounds(start, end))
    index.finish()
  }

  const parents = Array.from(
    { length: routes.length + terminals.length },
    (_, node) => node,
  )
  const component = (initialNode: number) => {
    let node = initialNode
    while (parents[node] !== node) {
      parents[node] = parents[parents[node]!]!
      node = parents[node]!
    }
    return node
  }
  for (const [
    segmentIndex,
    { start, end, layer, node },
  ] of segments.entries()) {
    for (const candidateIndex of index!.search(...bounds(start, end))) {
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
        ) <= tolerance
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
      return (index?.search(...bounds(point, point)) ?? []).some((i) => {
        const { start, end, layer, node } = segments[i]!
        return (
          node !== routeIndex &&
          point.layers.includes(layer) &&
          pointToSegmentDistance(point, start, end) <= tolerance
        )
      })
    },
  }
}

function addPadEndpointContacts(
  segments: CopperSegment[],
  routes: readonly SavedRoute[],
  terminals: readonly CopperContact[],
  pads: readonly PcbSmtPad[],
) {
  // A saved wire can end anywhere on the pad. Add that point to the
  // terminal's node so both connectivity and endpoint validation see it.
  // Index only the two ends per route, avoiding a scan of every pad per wire.
  const ends = routes
    .flatMap((route) => [route[0]!, route.at(-1)!])
    .filter((point) => point.route_type === "wire")
  if (!ends.length) return
  const endpointIndex = new Flatbush(ends.length)
  for (const { x, y, width } of ends) {
    const radius = width / 2 + SAVED_ROUTE_CONTACT_TOLERANCE
    endpointIndex.add(x - radius, y - radius, x + radius, y + radius)
  }
  endpointIndex.finish()
  const nodesByPort = new Map<PcbPort["pcb_port_id"], number[]>()
  for (const [i, terminal] of terminals.entries()) {
    if (!terminal.pcb_port_id) continue
    const nodes = nodesByPort.get(terminal.pcb_port_id) ?? []
    nodes.push(routes.length + i)
    nodesByPort.set(terminal.pcb_port_id, nodes)
  }
  for (const pad of pads) {
    const nodes = pad.pcb_port_id && nodesByPort.get(pad.pcb_port_id)
    if (!nodes) continue
    const copper = getSmtPadPolygon(pad)
    const { xmin, ymin, xmax, ymax } = copper.box
    for (const i of endpointIndex.search(xmin, ymin, xmax, ymax)) {
      const end = ends[i]!
      if (end.layer !== pad.layer) continue
      const point = new GeometryPoint(end.x, end.y)
      if (
        !copper.contains(point) &&
        point.distanceTo(copper)[0] >
          end.width / 2 + SAVED_ROUTE_CONTACT_TOLERANCE
      )
        continue
      for (const node of nodes) {
        segments.push({ start: end, end, layer: pad.layer, node })
      }
    }
  }
}
