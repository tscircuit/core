import type { LaterRoutingRequest } from "@tscircuit/bus-lanes-solver"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"
import type { RoutingPhasePlan } from "./GroupRoutingPhasePlan"
import {
  Group_applyDrcTolerancesToSimpleRouteJson,
  connectionIsInRoutingPhase,
  getRoutingPhaseBuses,
} from "./Group_phasedAutoroutingUtils"

/**
 * What the routing phases after the current one will route, in phase order:
 * each phase's connections and buses from the board's request, with the DRC
 * tolerances that phase sets. A router that receives them can leave those
 * connections room. Split-bus checks are left to each phase's own start.
 * Copied, so a router cannot change a later phase.
 */
export function getLaterRoutingRequests(
  simpleRouteJson: SimpleRouteJson,
  laterRoutingPhasePlans: RoutingPhasePlan[],
): LaterRoutingRequest[] {
  return laterRoutingPhasePlans
    .filter(
      (laterRoutingPhasePlan) =>
        !laterRoutingPhasePlan.reroute &&
        !laterRoutingPhasePlan.testPointOptions,
    )
    .map((laterRoutingPhasePlan) => {
      const laterPhaseConnections = simpleRouteJson.connections.filter(
        (connection) =>
          connectionIsInRoutingPhase(connection, laterRoutingPhasePlan),
      )
      const laterPhaseBuses = getRoutingPhaseBuses(
        simpleRouteJson,
        new Set(laterPhaseConnections.map((connection) => connection.name)),
      )
      const laterPhaseSimpleRouteJson =
        Group_applyDrcTolerancesToSimpleRouteJson(
          { ...simpleRouteJson, connections: laterPhaseConnections },
          laterRoutingPhasePlan.drcTolerances,
        )
      return structuredClone({
        connections: laterPhaseSimpleRouteJson.connections,
        buses: laterPhaseBuses.length > 0 ? laterPhaseBuses : undefined,
        drcTolerances: laterRoutingPhasePlan.drcTolerances,
      })
    })
    .filter((laterRoutingRequest) => laterRoutingRequest.connections.length > 0)
}
