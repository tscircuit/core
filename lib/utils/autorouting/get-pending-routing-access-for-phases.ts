import type { RoutingPhasePlan } from "lib/components/primitive-components/Group/GroupRoutingPhasePlan"
import {
  Group_applyDrcTolerancesToSimpleRouteJson,
  Group_filterSimpleRouteJsonForPhase,
} from "lib/components/primitive-components/Group/Group_phasedAutoroutingUtils"
import type {
  SimpleRouteJson,
  SimpleRoutePendingRoutingAccess,
  SimpleRouteRoutingDrcTolerances,
} from "./SimpleRouteJson"

const toleranceNames = [
  "minTraceWidth",
  "minViaHoleEdgeToViaHoleEdgeClearance",
  "minPlatedHoleDrillEdgeToDrillEdgeClearance",
  "minTraceToPadEdgeClearance",
  "minTraceToHoleEdgeClearance",
  "minPadEdgeToPadEdgeClearance",
  "minBoardEdgeClearance",
  "minViaEdgeToPadEdgeClearance",
  "minViaHoleDiameter",
  "minViaPadDiameter",
] as const

/** Future electrical requests in board-world XY mm (+X right, +Y up).
 * Reserve their pad access before earlier phases can surround it. Requests
 * retain their own bus, pair and resolved DRC rules; authored inputs stay fixed.
 * Region reroutes and saved outputs are not speculative fresh bus requests.
 */
export function getPendingRoutingAccessForPhases(
  input: SimpleRouteJson,
  phases: readonly RoutingPhasePlan[],
): SimpleRoutePendingRoutingAccess[] {
  const pending: SimpleRoutePendingRoutingAccess[] = []
  for (const phase of phases) {
    if (
      phase.reroute ||
      phase.getPrecomputedRoutingResult ||
      phase.routingPcbGroupId ||
      phase.routingBounds
    )
      continue
    const selected = Group_filterSimpleRouteJsonForPhase(input, phase)
    if (!selected.connections.length) continue
    const request = Group_applyDrcTolerancesToSimpleRouteJson(
      selected,
      phase.drcTolerances,
    )
    const drcTolerances: SimpleRouteRoutingDrcTolerances = {}
    for (const name of toleranceNames) {
      const tolerance = request[name]
      if (tolerance !== undefined) drcTolerances[name] = tolerance
    }
    pending.push({
      connections: request.connections,
      buses: request.buses,
      differentialPairs: request.differentialPairs,
      drcTolerances,
    })
  }
  return pending
}
