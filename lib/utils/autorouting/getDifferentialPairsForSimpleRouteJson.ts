import type {
  SimpleRouteConnection,
  SimpleRouteDifferentialPair,
} from "./SimpleRouteJson"
import { getDifferentialPairCohortLabel } from "./getDifferentialPairCohortLabel"
import { getDifferentialPairSrjConnectionNamesByCohortOrThrow } from "./getDifferentialPairSrjConnectionNamesByCohortOrThrow"
import {
  type DifferentialPairSource,
  type ResolvedDifferentialPair,
  getResolvedDifferentialPairs,
} from "./getResolvedDifferentialPairs"

export const getDifferentialPairsForSimpleRouteJson = (
  input: { srjConnections: SimpleRouteConnection[] } & (
    | DifferentialPairSource
    | {
        resolvedPairs: ResolvedDifferentialPair[]
        sourceTraces: DifferentialPairSource["sourceTraces"]
      }
  ),
) => {
  const { srjConnections, sourceTraces } = input
  const pairs =
    "resolvedPairs" in input
      ? input.resolvedPairs
      : getResolvedDifferentialPairs(input)
  const srjDifferentialPairs: SimpleRouteDifferentialPair[] = []
  for (const differentialPair of pairs) {
    const { positive, negative } = differentialPair
    const differentialPairSourceTraces = sourceTraces.filter(
      (t) => t.subcircuit_id === positive.subcircuit_id,
    )
    const positiveSrjConnectionNamesByCohort =
      getDifferentialPairSrjConnectionNamesByCohortOrThrow({
        srjConnections,
        differentialPairName: differentialPair.name,
        differentialPairSourceTraces,
        sourceTraceId: positive.source_trace_id,
        traceSubcircuitConnectivityMapKey:
          positive.subcircuit_connectivity_map_key,
        traceNameOrPortSelector: positive.name ?? positive.source_trace_id,
      })
    const negativeSrjConnectionNamesByCohort =
      getDifferentialPairSrjConnectionNamesByCohortOrThrow({
        srjConnections,
        differentialPairName: differentialPair.name,
        differentialPairSourceTraces,
        sourceTraceId: negative.source_trace_id,
        traceSubcircuitConnectivityMapKey:
          negative.subcircuit_connectivity_map_key,
        traceNameOrPortSelector: negative.name ?? negative.source_trace_id,
      })

    // Note: SRJ names this value lengthTolerance, but it carries
    // maxLengthSkew unchanged.
    const lengthTolerance: number = differentialPair.maxLengthSkew ?? 0.1
    for (const cohort of positiveSrjConnectionNamesByCohort.keys()) {
      if (negativeSrjConnectionNamesByCohort.has(cohort)) continue
      throw new Error(
        `Differential pair "${differentialPair.name}" has a positive SRJ connection in ${getDifferentialPairCohortLabel(cohort)} without a matching negative SRJ connection`,
      )
    }
    for (const cohort of negativeSrjConnectionNamesByCohort.keys()) {
      if (positiveSrjConnectionNamesByCohort.has(cohort)) continue
      throw new Error(
        `Differential pair "${differentialPair.name}" has a negative SRJ connection in ${getDifferentialPairCohortLabel(cohort)} without a matching positive SRJ connection`,
      )
    }
    for (const [
      cohort,
      positiveSrjConnectionName,
    ] of positiveSrjConnectionNamesByCohort) {
      const negativeSrjConnectionName =
        negativeSrjConnectionNamesByCohort.get(cohort)!
      const positivePath = srjConnections.find(
        (c) => c.name === positiveSrjConnectionName,
      )?.path
      const negativePath = srjConnections.find(
        (c) => c.name === negativeSrjConnectionName,
      )?.path
      if ((positivePath?.length ?? 2) !== (negativePath?.length ?? 2)) {
        throw new Error(
          `Differential pair "${differentialPair.name}" members have paths with different numbers of terminals`,
        )
      }
      srjDifferentialPairs.push({
        connectionNames: [positiveSrjConnectionName, negativeSrjConnectionName],
        lengthTolerance,
        ...(differentialPair.pcbTraceGap !== undefined
          ? { traceGap: differentialPair.pcbTraceGap }
          : {}),
        ...(differentialPair.maxUncoupledLength !== undefined
          ? {
              maxUncoupledLength: differentialPair.maxUncoupledLength,
            }
          : {}),
      })
    }
  }

  return srjDifferentialPairs.length > 0 ? srjDifferentialPairs : undefined
}
