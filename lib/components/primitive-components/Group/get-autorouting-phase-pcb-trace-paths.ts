import { fanoutTracePath } from "@tscircuit/props"
import { applyToPoint, inverse } from "transformation-matrix"
import type { PcbPort } from "circuit-json"
import {
  getRoutePointEndpoint,
  transformPcbTraceRoute,
} from "lib/utils/pcb-trace-route-point-utils"
import type {
  SimpleRouteJson,
  SimplifiedPcbTrace,
  SingleLayerConnectionPoint,
} from "lib/utils/autorouting/SimpleRouteJson"
import type { Port } from "../Port"
import type { IGroup } from "./IGroup"
import type { ISubcircuit } from "./Subcircuit/ISubcircuit"
import {
  getSavedPcbTracePathTransform,
  type SavedPcbTracePath,
} from "./get-saved-pcb-trace-path-transform"
import {
  getSavedAutoroutingPhaseTracesFromPaths,
  getValidatedCompleteSavedPaths,
} from "./get-saved-autorouting-phase-traces"
import { getSavedPhaseRouteContacts } from "./get-saved-route-contacts"

export type AutoroutingPhasePcbTracePaths = {
  pcbTracePaths?: SavedPcbTracePath[]
  pcbTracePathsUnavailableReason?: string
}

type PcbPortId = PcbPort["pcb_port_id"]

const touches = (
  point: SavedPcbTracePath["route"][number],
  terminal: SingleLayerConnectionPoint,
  end = false,
) => {
  let side: "start" | "end" = "start"
  if (end) side = "end"
  const endpoint = getRoutePointEndpoint(point, side)
  return (
    Math.hypot(endpoint.x - terminal.x, endpoint.y - terminal.y) < 1e-4 &&
    endpoint.layer === terminal.layer
  )
}

/**
 * Export only this routing stage's copper, using port selectors and the enclosing
 * group's local PCB frame: mm, +X right, +Y up, +Z above, right-handed. These are
 * points (translation applies); physical board layers are unchanged. The input
 * SRJ and solver traces are board-world points. Neither is mutated.
 *
 * Every exported array is validated by the saved-path importer. Routes outside
 * that API's port-anchored route model produce an explicit reason, never a
 * partially replayable array. Export failure must not fail successful routing.
 */
export function getAutoroutingPhasePcbTracePaths({
  group,
  subcircuit,
  input,
  traces,
  isFanout,
}: {
  group: Pick<IGroup, "pcb_group_id" | "_computePcbGlobalTransformBeforeLayout">
  subcircuit: Pick<ISubcircuit, "selectOne" | "selectAll">
  input: SimpleRouteJson
  traces: SimplifiedPcbTrace[]
  isFanout: boolean
}): AutoroutingPhasePcbTracePaths {
  try {
    const portsByPcbPortId = new Map<PcbPortId, Port>(
      (subcircuit.selectAll("port") as Port[])
        .filter((port) => port.pcb_port_id)
        .map((port) => [port.pcb_port_id!, port]),
    )
    const routes = traces.map((trace) => {
      if (
        trace.route.length < 2 ||
        trace.route.some((point) => point.route_type === "jumper")
      ) {
        throw new Error(
          "Only port-anchored wire/via/through-pad routes can be saved",
        )
      }
      return fanoutTracePath.shape.route.parse(
        trace.route.map((point) => {
          if (point.route_type !== "through_obstacle") return point
          return {
            route_type: "through_pad",
            start: point.start,
            end: point.end,
            width: point.width,
            start_layer: point.from_layer,
            end_layer: point.to_layer,
          }
        }),
      )
    })
    const toSavedPath = (
      route: SavedPcbTracePath["route"],
      terminal: SingleLayerConnectionPoint,
      port: Port,
    ) => {
      const selector = terminal.port_selector ?? port.getPortSelector()
      const matchingPorts = subcircuit
        .selectAll(selector)
        .filter(
          (component): component is Port => component.componentName === "Port",
        )
      if (matchingPorts.length !== 1 || matchingPorts[0] !== port)
        throw new Error(`PCB port selector is not unique: ${selector}`)
      const transform = inverse(getSavedPcbTracePathTransform(group, port))
      return fanoutTracePath.parse({
        connection: selector,
        route: transformPcbTraceRoute(route, (point) =>
          applyToPoint(transform, point),
        ),
      })
    }
    if (!isFanout) {
      const contacts = getSavedPhaseRouteContacts(routes, input, (id) =>
        portsByPcbPortId.get(id)?.root?.db.pcb_port.get(id),
      )
      const paths = routes.map((route, routeIndex) => {
        const terminals = contacts
          .getRouteTerminals(routeIndex)
          .filter(
            ({ point }) =>
              point.pcb_port_id && portsByPcbPortId.has(point.pcb_port_id),
          )
        const anchor =
          terminals.find(({ point }) => touches(route[0]!, point)) ??
          terminals[0]
        if (!anchor)
          throw new Error(
            "Saved routes must connect to a PCB port in this phase",
          )
        const { point } = anchor
        return toSavedPath(
          route,
          point,
          portsByPcbPortId.get(point.pcb_port_id!)!,
        )
      })
      getValidatedCompleteSavedPaths({ group, subcircuit, paths, input })
      return { pcbTracePaths: paths }
    }

    const terminals = input.connections.flatMap(
      (connection) => connection.pointsToConnect,
    )
    const endpoints = routes.map((route) => [
      terminals.filter((terminal) => touches(route[0]!, terminal)),
      terminals.filter((terminal) => touches(route.at(-1)!, terminal, true)),
    ])
    const degreeByTerminal = new Map<SingleLayerConnectionPoint, number>()
    for (const routeEndpoints of endpoints) {
      for (const terminal of new Set(routeEndpoints.flat())) {
        degreeByTerminal.set(
          terminal,
          (degreeByTerminal.get(terminal) ?? 0) + 1,
        )
      }
    }
    const paths: SavedPcbTracePath[] = []
    const usedPorts = new Set<Port>()
    const remainingRoutes = new Set(routes.keys())
    // Peel off leaves so each path starts at a still-available PCB port. This
    // matches the importer's endpoint-consumption order for multi-terminal nets.
    while (remainingRoutes.size) {
      let exported = false
      for (const routeIndex of remainingRoutes) {
        for (const reverse of [false, true]) {
          // Provisional fanout exits can coincide with a source pad. Only
          // physical ports can anchor a saved path; exits are not extra ports.
          const candidates = endpoints[routeIndex]![reverse ? 1 : 0]!.filter(
            (terminal) => terminal.pcb_port_id,
          )
          if (candidates.length !== 1) continue
          const terminal = candidates[0]!
          if (!terminal.pcb_port_id || degreeByTerminal.get(terminal) !== 1)
            continue
          const port = portsByPcbPortId.get(terminal.pcb_port_id)
          if (!port || usedPorts.has(port)) continue
          let route = routes[routeIndex]!
          if (reverse) {
            route = route.toReversed().map((point) => {
              if (point.route_type === "through_pad") {
                return {
                  ...point,
                  start: point.end,
                  end: point.start,
                  start_layer: point.end_layer,
                  end_layer: point.start_layer,
                }
              }
              if (point.route_type === "via") {
                return {
                  ...point,
                  from_layer: point.to_layer,
                  to_layer: point.from_layer,
                }
              }
              return point
            })
          }
          paths.push(toSavedPath(route, terminal, port))
          usedPorts.add(port)
          remainingRoutes.delete(routeIndex)
          for (const endpoint of new Set(endpoints[routeIndex]!.flat())) {
            degreeByTerminal.set(endpoint, degreeByTerminal.get(endpoint)! - 1)
          }
          exported = true
          break
        }
      }
      if (!exported)
        throw new Error(
          "Routes contain a junction or endpoint that cannot select a unique PCB port",
        )
    }
    getSavedAutoroutingPhaseTracesFromPaths({
      group,
      subcircuit,
      paths,
      input,
      isFanout,
    })
    return { pcbTracePaths: paths }
  } catch (error) {
    return {
      pcbTracePathsUnavailableReason:
        error instanceof Error ? error.message : String(error),
    }
  }
}
