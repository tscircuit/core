import type { DifferentialPair } from "./DifferentialPair"
import { resolveDifferentialPairConnection } from "./resolveDifferentialPairConnection"

export const DifferentialPair_doInitialSourceDesignRuleChecks = (
  pair: DifferentialPair,
): void => {
  const { db } = pair.root!
  const props = pair._parsedProps
  const subcircuit_id = pair.getSubcircuit().subcircuit_id ?? undefined
  const traces = db.source_trace
    .list()
    .filter((t) => t.subcircuit_id === subcircuit_id)
  const positive = resolveDifferentialPairConnection({
    pair,
    property: "positiveConnection",
    traces,
  })
  const negative = resolveDifferentialPairConnection({
    pair,
    property: "negativeConnection",
    traces,
  })
  if (!positive || !negative) return

  const source_trace_ids = [
    ...new Set([...positive.traceIds, ...negative.traceIds]),
  ]
  if (!source_trace_ids.length) return

  const differential_pair =
    positive.traceId && negative.traceId
      ? {
          positive_source_trace_id: positive.traceId,
          negative_source_trace_id: negative.traceId,
          trace_gap: props.pcbTraceGap,
          max_uncoupled_length: props.maxUncoupledLength,
        }
      : undefined

  // Both endpoints can declare the same pair. Named paths retain their
  // membership even when a branch prevents point-to-point routing.
  if (positive.isPin && negative.isPin) {
    if (!differential_pair) return
    if (
      db.source_bus
        .list()
        .some(
          ({ differential_pair: existing }) =>
            existing?.positive_source_trace_id === positive.traceId &&
            existing?.negative_source_trace_id === negative.traceId,
        )
    )
      return
  }

  db.source_bus.insert({
    name: pair.name,
    source_trace_ids,
    max_length_skew: props.maxLengthSkew,
    target_differential_impedance: props.targetDifferentialImpedance,
    ...(differential_pair && { differential_pair }),
    subcircuit_id,
  })
}
