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

  // Named paths retain membership even when a branch prevents routing.
  if (!differential_pair && positive.isPin && negative.isPin) return

  if (differential_pair) {
    for (const bus of db.source_bus.list()) {
      const existing = bus.differential_pair
      if (!existing || bus.subcircuit_id !== subcircuit_id) continue
      const pos = existing.positive_source_trace_id
      const neg = existing.negative_source_trace_id
      const label = `Differential pairs "${bus.name}" and "${pair.name}"`
      if (pos === negative.traceId && neg === positive.traceId)
        throw new Error(`${label} have reversed polarity`)
      if (pos !== positive.traceId || neg !== negative.traceId) continue

      for (const [property, previous] of [
        ["pcbTraceGap", existing.trace_gap],
        ["maxUncoupledLength", existing.max_uncoupled_length],
        ["maxLengthSkew", bus.max_length_skew],
        ["targetDifferentialImpedance", bus.target_differential_impedance],
      ] as const) {
        const requested = props[property]
        if (previous != null && requested != null && previous !== requested)
          throw new Error(
            `${label} have conflicting ${property} values (${previous} and ${requested})`,
          )
      }
      db.source_bus.update(bus.source_bus_id, {
        max_length_skew: bus.max_length_skew ?? props.maxLengthSkew,
        target_differential_impedance:
          bus.target_differential_impedance ??
          props.targetDifferentialImpedance,
        differential_pair: {
          ...existing,
          trace_gap: existing.trace_gap ?? props.pcbTraceGap,
          max_uncoupled_length:
            existing.max_uncoupled_length ?? props.maxUncoupledLength,
        },
      })
      return
    }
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
