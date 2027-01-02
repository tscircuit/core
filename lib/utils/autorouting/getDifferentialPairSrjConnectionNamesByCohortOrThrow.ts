import type { SourcePort, SourceTrace } from "circuit-json"
import type {
  PcbGroupId,
  SimpleRouteConnection,
  SrjConnectionName,
} from "./SimpleRouteJson"
type SourceTraceId = SourceTrace["source_trace_id"]
type SourceNetId = NonNullable<SourceTrace["connected_source_net_ids"]>[number]
type SourcePortId = NonNullable<SourcePort["source_port_id"]>

type SubcircuitConnectivityMapKey = NonNullable<
  SourceTrace["subcircuit_connectivity_map_key"]
>

type DifferentialPairMember = {
  srjConnections: SimpleRouteConnection[]
  differentialPairName: string
  differentialPairSourceTraces: SourceTrace[]
  sourceTraceId: SourceTraceId
  traceSubcircuitConnectivityMapKey?: SubcircuitConnectivityMapKey
  traceNameOrPortSelector: string
}

/**
 * Automatic breakouts split one source trace into a global SRJ connection and
 * one local connection per routing PCB group. `undefined` identifies the
 * global cohort.
 */
type DifferentialPairSrjConnectionCohort = PcbGroupId | undefined

export const getDifferentialPairSrjConnectionNamesByCohortOrThrow = ({
  srjConnections,
  differentialPairName,
  differentialPairSourceTraces,
  sourceTraceId,
  traceSubcircuitConnectivityMapKey,
  traceNameOrPortSelector,
}: DifferentialPairMember): Map<
  DifferentialPairSrjConnectionCohort,
  SrjConnectionName
> => {
  const differentialPairSourcePortIds = new Set<SourcePortId>()
  const differentialPairSourceNetIds = new Set<SourceNetId>()
  for (const sourceTrace of differentialPairSourceTraces) {
    if (
      traceSubcircuitConnectivityMapKey &&
      sourceTrace.subcircuit_connectivity_map_key ===
        traceSubcircuitConnectivityMapKey
    ) {
      for (const sourcePortId of sourceTrace.connected_source_port_ids) {
        differentialPairSourcePortIds.add(sourcePortId)
      }
      for (const sourceNetId of sourceTrace.connected_source_net_ids ?? []) {
        differentialPairSourceNetIds.add(sourceNetId)
      }
    }
  }

  // A shared electrical net does not identify the selected physical path.
  let matchingSrjConnections = srjConnections.filter(
    (connection) => connection.source_trace_id === sourceTraceId,
  )
  if (
    matchingSrjConnections.length === 0 &&
    differentialPairSourcePortIds.size === 2
  ) {
    // Net-attached fragments may be represented by one net-level connection.
    // This is safe only for a two-terminal conductor, never another branch's
    // source_trace_id or an aggregate net containing termination terminals.
    matchingSrjConnections = srjConnections.filter((connection) =>
      differentialPairSourceNetIds.has(connection.name),
    )
  }

  if (matchingSrjConnections.length === 0) {
    throw new Error(
      `Could not find an SRJ connection for trace name or port selector "${traceNameOrPortSelector}" in differential pair "${differentialPairName}"`,
    )
  }

  const connectionNamesByCohort = new Map<
    DifferentialPairSrjConnectionCohort,
    SrjConnectionName
  >()
  for (const srjConnection of matchingSrjConnections) {
    const cohort = srjConnection.routingPcbGroupId
    if (connectionNamesByCohort.has(cohort)) {
      const cohortLabel =
        cohort === undefined
          ? "the global routing cohort"
          : "one local routing region"
      throw new Error(
        `Trace name or port selector "${traceNameOrPortSelector}" matches multiple SRJ connections in ${cohortLabel} for differential pair "${differentialPairName}"`,
      )
    }
    connectionNamesByCohort.set(cohort, srjConnection.name)
  }

  return connectionNamesByCohort
}
