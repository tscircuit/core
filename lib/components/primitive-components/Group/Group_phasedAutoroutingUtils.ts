import type {
  SimpleRouteConnection,
  SimpleRouteDifferentialPair,
  SimpleRouteJson,
  SimpleRoutePendingRoutingAccess,
  SimpleRouteRoutingDrcTolerances,
} from "lib/utils/autorouting/SimpleRouteJson"
import { getSrjOutlineForRoutingBounds } from "lib/utils/autorouting/get-srj-outline-for-routing-bounds"
import { expandSrjBoundsToIncludeConnectionPoints } from "lib/utils/autorouting/expand-srj-bounds-to-include-connection-points"
import { RoutingPhasePreparationError } from "lib/utils/autorouting/routing-phase-preparation-error"
import type {
  RoutingPhaseDrcTolerances,
  RoutingPhasePlan,
} from "./GroupRoutingPhasePlan"
import { getPairedBreakoutExitTarget } from "./getPairedBreakoutExitTarget"

export function connectionIsInRoutingPhase(
  connection: SimpleRouteConnection,
  phasePlan: RoutingPhasePlan,
): boolean {
  if (connection.routingPcbGroupId) {
    return connection.routingPcbGroupId === phasePlan.routingPcbGroupId
  }

  for (const trace of phasePlan.traces) {
    if (!trace.source_trace_id) continue
    if (connection.source_trace_id === trace.source_trace_id) return true
    if (connection.name === trace.source_trace_id) return true
    if (connection.rootConnectionName === trace.source_trace_id) return true
    if (connection.mergedConnectionNames?.includes(trace.source_trace_id)) {
      return true
    }
  }

  for (const net of phasePlan.nets) {
    if (!net.source_net_id) continue
    if (connection.name === net.source_net_id) return true
  }

  return false
}

export function Group_hasPhasedAutorouting(
  routingPhasePlans: RoutingPhasePlan[],
): boolean {
  for (const plan of routingPhasePlans) {
    if (plan.routingPcbGroupId) return true
    if (plan.routingPhaseIndex !== null) return true
  }
  return false
}

export function Group_filterSimpleRouteJsonForPhase(
  simpleRouteJson: SimpleRouteJson,
  phasePlan: RoutingPhasePlan,
): SimpleRouteJson {
  const connections: SimpleRouteConnection[] = []
  for (const connection of simpleRouteJson.connections) {
    if (connectionIsInRoutingPhase(connection, phasePlan)) {
      connections.push(connection)
    }
  }

  const includedConnectionNames: Set<string> = new Set()
  for (const connection of connections) {
    includedConnectionNames.add(connection.name)
  }

  const differentialPairs: SimpleRouteDifferentialPair[] = []
  for (const differentialPair of simpleRouteJson.differentialPairs ?? []) {
    const positiveConnectionIncluded: boolean = includedConnectionNames.has(
      differentialPair.connectionNames[0],
    )
    const negativeConnectionIncluded: boolean = includedConnectionNames.has(
      differentialPair.connectionNames[1],
    )
    if (positiveConnectionIncluded !== negativeConnectionIncluded) {
      throw new Error(
        `Differential pair "${differentialPair.connectionNames.join("/")}" cannot be split across autorouting phases`,
      )
    }
    if (positiveConnectionIncluded) differentialPairs.push(differentialPair)
  }

  const srjConnectionByName = new Map(
    simpleRouteJson.connections.map((connection) => [
      connection.name,
      connection,
    ]),
  )

  const buses = (simpleRouteJson.buses ?? [])
    .map((bus) => {
      const connectionNames = bus.connectionNames.filter((connectionName) =>
        includedConnectionNames.has(connectionName),
      )
      // A breakout splits each member into local escapes and a global bridge.
      // Compare within the same physical routing cohort, as differential-pair
      // conversion does in getDifferentialPairSrjConnectionNamesByCohortOrThrow.
      const cohortConnectionNames = bus.connectionNames.filter(
        (connectionName) =>
          srjConnectionByName.get(connectionName)?.routingPcbGroupId ===
          phasePlan.routingPcbGroupId,
      )
      if (
        bus.maxLengthSkew !== undefined &&
        connectionNames.length > 0 &&
        connectionNames.length !== cohortConnectionNames.length
      ) {
        throw new RoutingPhasePreparationError(
          `Length-matched bus "${bus.name || "unnamed bus"}" cannot be split across autorouting phases. Assign the complete bus to one routingPhaseIndex.`,
        )
      }
      const connectionExitTargets = Object.fromEntries(
        connectionNames.flatMap((connectionName) => {
          const connection = srjConnectionByName.get(connectionName)
          if (!connection) return []
          const pairedTarget = getPairedBreakoutExitTarget(
            simpleRouteJson,
            connection,
          )
          return pairedTarget ? [[connectionName, pairedTarget]] : []
        }),
      )
      return {
        ...bus,
        connectionNames,
        ...(Object.keys(connectionExitTargets).length > 0
          ? { connectionExitTargets }
          : {}),
      }
    })
    .filter((bus) => bus.connectionNames.length > 0)

  const bounds = expandSrjBoundsToIncludeConnectionPoints({
    bounds: phasePlan.routingBounds ?? simpleRouteJson.bounds,
    connections,
  })

  return {
    ...simpleRouteJson,
    bounds,
    outline: getSrjOutlineForRoutingBounds(simpleRouteJson, bounds),
    connections,
    differentialPairs:
      differentialPairs.length > 0 ? differentialPairs : undefined,
    buses: buses.length > 0 ? buses : undefined,
  }
}

function hasDrcTolerances(
  drcTolerances: RoutingPhaseDrcTolerances | undefined,
): drcTolerances is RoutingPhaseDrcTolerances {
  if (!drcTolerances) return false
  return Object.values(drcTolerances).some((value) => value !== undefined)
}

function applyMinTraceWidthToConnections(
  connections: SimpleRouteConnection[],
  minTraceWidth: number | undefined,
): SimpleRouteConnection[] {
  if (minTraceWidth === undefined) return connections

  return connections.map((connection) => ({
    ...connection,
    nominalTraceWidth: Math.max(
      connection.nominalTraceWidth ?? minTraceWidth,
      minTraceWidth,
    ),
    width: Math.max(connection.width ?? minTraceWidth, minTraceWidth),
  }))
}

export function Group_applyDrcTolerancesToSimpleRouteJson(
  simpleRouteJson: SimpleRouteJson,
  drcTolerances: RoutingPhaseDrcTolerances | undefined,
): SimpleRouteJson {
  if (!hasDrcTolerances(drcTolerances)) return simpleRouteJson

  const minTraceWidth =
    drcTolerances.minTraceWidth ?? simpleRouteJson.minTraceWidth
  const minViaHoleDiameter =
    drcTolerances.minViaHoleDiameter ?? simpleRouteJson.minViaHoleDiameter
  const minViaPadDiameter =
    drcTolerances.minViaPadDiameter ?? simpleRouteJson.minViaPadDiameter
  const minTraceToHoleEdgeClearance =
    drcTolerances.minTraceToHoleEdgeClearance ??
    simpleRouteJson.minTraceToHoleEdgeClearance
  const minTraceToPadEdgeClearance =
    drcTolerances.minTraceToPadEdgeClearance ??
    simpleRouteJson.minTraceToPadEdgeClearance
  const minViaEdgeToPadEdgeClearance =
    drcTolerances.minViaEdgeToPadEdgeClearance ??
    simpleRouteJson.minViaEdgeToPadEdgeClearance
  const minViaHoleEdgeToViaHoleEdgeClearance =
    drcTolerances.minViaHoleEdgeToViaHoleEdgeClearance ??
    simpleRouteJson.minViaHoleEdgeToViaHoleEdgeClearance
  const minPlatedHoleDrillEdgeToDrillEdgeClearance =
    drcTolerances.minPlatedHoleDrillEdgeToDrillEdgeClearance ??
    simpleRouteJson.minPlatedHoleDrillEdgeToDrillEdgeClearance
  const minPadEdgeToPadEdgeClearance =
    drcTolerances.minPadEdgeToPadEdgeClearance ??
    simpleRouteJson.minPadEdgeToPadEdgeClearance
  const minBoardEdgeClearance =
    drcTolerances.minBoardEdgeClearance ?? simpleRouteJson.minBoardEdgeClearance

  return {
    ...simpleRouteJson,
    connections: applyMinTraceWidthToConnections(
      simpleRouteJson.connections,
      drcTolerances.minTraceWidth,
    ),
    minTraceWidth,
    minViaDiameter: minViaPadDiameter,
    minViaHoleDiameter,
    minViaPadDiameter,
    min_via_hole_diameter: minViaHoleDiameter,
    min_via_pad_diameter: minViaPadDiameter,
    minTraceToPadEdgeClearance,
    minTraceToHoleEdgeClearance,
    minViaEdgeToPadEdgeClearance,
    minViaHoleEdgeToViaHoleEdgeClearance,
    minPlatedHoleDrillEdgeToDrillEdgeClearance,
    minPadEdgeToPadEdgeClearance,
    minBoardEdgeClearance,
  }
}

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
