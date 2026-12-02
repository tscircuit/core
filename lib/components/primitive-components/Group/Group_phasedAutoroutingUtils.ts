import type {
  PendingRoutingAccess,
  RoutingPhaseDrcTolerances,
  SimpleRouteBus,
  SimpleRouteConnection,
  SimpleRouteDifferentialPair,
  SimpleRouteJson,
  SrjConnectionName,
} from "lib/utils/autorouting/SimpleRouteJson"
import { getSrjOutlineForRoutingBounds } from "lib/utils/autorouting/get-srj-outline-for-routing-bounds"
import { expandSrjBoundsToIncludeConnectionPoints } from "lib/utils/autorouting/expand-srj-bounds-to-include-connection-points"
import { RoutingPhasePreparationError } from "lib/utils/autorouting/routing-phase-preparation-error"
import type { RoutingPhasePlan } from "./GroupRoutingPhasePlan"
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

/**
 * The buses a phase routes: each bus trimmed to the phase's connections, with
 * breakout exit targets for members whose global half routes elsewhere.
 */
function getRoutingPhaseBuses(
  simpleRouteJson: SimpleRouteJson,
  routingPhaseConnectionNames: Set<SrjConnectionName>,
): SimpleRouteBus[] {
  const srjConnectionByName = new Map(
    simpleRouteJson.connections.map((connection) => [
      connection.name,
      connection,
    ]),
  )
  return (simpleRouteJson.buses ?? [])
    .map((bus) => {
      const routingPhaseBusConnectionNames = bus.connectionNames.filter(
        (connectionName) => routingPhaseConnectionNames.has(connectionName),
      )
      const connectionExitTargets = Object.fromEntries(
        routingPhaseBusConnectionNames.flatMap((connectionName) => {
          const connection = srjConnectionByName.get(connectionName)
          if (!connection) return []
          const pairedBreakoutExitTarget = getPairedBreakoutExitTarget(
            simpleRouteJson,
            connection,
          )
          return pairedBreakoutExitTarget
            ? [[connectionName, pairedBreakoutExitTarget]]
            : []
        }),
      )
      return {
        ...bus,
        connectionNames: routingPhaseBusConnectionNames,
        ...(Object.keys(connectionExitTargets).length > 0
          ? { connectionExitTargets }
          : {}),
      }
    })
    .filter((bus) => bus.connectionNames.length > 0)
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

  // A breakout splits each member into local escapes and a global bridge.
  // Compare within the same physical routing cohort, as differential-pair
  // conversion does in getDifferentialPairSrjConnectionNamesByCohortOrThrow.
  for (const bus of simpleRouteJson.buses ?? []) {
    if (bus.maxLengthSkew === undefined) continue
    const phaseBusMemberCount = bus.connectionNames.filter((connectionName) =>
      includedConnectionNames.has(connectionName),
    ).length
    const cohortBusMemberCount = bus.connectionNames.filter(
      (connectionName) =>
        srjConnectionByName.get(connectionName)?.routingPcbGroupId ===
        phasePlan.routingPcbGroupId,
    ).length
    if (
      phaseBusMemberCount > 0 &&
      phaseBusMemberCount !== cohortBusMemberCount
    ) {
      throw new RoutingPhasePreparationError(
        `Length-matched bus "${bus.name || "unnamed bus"}" cannot be split across autorouting phases. Assign the complete bus to one routingPhaseIndex.`,
      )
    }
  }
  const buses = getRoutingPhaseBuses(simpleRouteJson, includedConnectionNames)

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

/**
 * What later phases still need to reach, so the current router can leave them
 * room. Uses each phase's own connection, bus and DRC tolerance preparation,
 * without its split checks: a later phase reports its own errors when it
 * starts. Copied because routers may edit their input.
 */
export function getPendingRoutingAccess(
  simpleRouteJson: SimpleRouteJson,
  laterPhasePlans: RoutingPhasePlan[],
): PendingRoutingAccess[] {
  return laterPhasePlans
    .filter(
      (laterPhasePlan) =>
        !laterPhasePlan.reroute && !laterPhasePlan.testPointOptions,
    )
    .map((laterPhasePlan) => {
      const laterPhaseConnections = simpleRouteJson.connections.filter(
        (connection) => connectionIsInRoutingPhase(connection, laterPhasePlan),
      )
      const laterPhaseBuses = getRoutingPhaseBuses(
        simpleRouteJson,
        new Set(laterPhaseConnections.map((connection) => connection.name)),
      )
      const laterPhaseSimpleRouteJson =
        Group_applyDrcTolerancesToSimpleRouteJson(
          { ...simpleRouteJson, connections: laterPhaseConnections },
          laterPhasePlan.drcTolerances,
        )
      return structuredClone({
        connections: laterPhaseSimpleRouteJson.connections,
        buses: laterPhaseBuses.length > 0 ? laterPhaseBuses : undefined,
        ...(hasDrcTolerances(laterPhasePlan.drcTolerances)
          ? { drcTolerances: laterPhasePlan.drcTolerances }
          : {}),
      })
    })
    .filter(
      (laterPhaseRoutingAccess) =>
        laterPhaseRoutingAccess.connections.length > 0,
    )
}
