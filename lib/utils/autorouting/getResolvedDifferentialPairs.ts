import type { SourceBus, SourceTrace } from "circuit-json"
import type { DifferentialPair } from "lib/components/primitive-components/DifferentialPair"
import type { Port } from "lib/components/primitive-components/Port/Port"

export type DifferentialPairSource = {
  sourceTraces: SourceTrace[]
  sourceBuses?: SourceBus[]
  differentialPairs: DifferentialPair[]
  subcircuitId?: SourceTrace["subcircuit_id"] | null
}

export type ResolvedDifferentialPair = {
  name: string
  positive: SourceTrace
  negative: SourceTrace
  maxLengthSkew?: number
  pcbTraceGap?: number
  maxUncoupledLength?: number
}

/** Use the same resolved source traces for PCB path preservation and length matching. */
export function getResolvedDifferentialPairs({
  sourceTraces,
  sourceBuses,
  differentialPairs,
  subcircuitId,
}: DifferentialPairSource) {
  const pairs: ResolvedDifferentialPair[] = []
  const tracesById = new Map(sourceTraces.map((t) => [t.source_trace_id, t]))
  for (const bus of sourceBuses ?? []) {
    const pair = bus.differential_pair
    if (!pair || (subcircuitId && bus.subcircuit_id !== subcircuitId)) continue
    const positive = tracesById.get(pair.positive_source_trace_id)
    const negative = tracesById.get(pair.negative_source_trace_id)
    if (!positive || !negative) continue
    pairs.push({
      name: bus.name ?? bus.source_bus_id,
      positive,
      negative,
      maxLengthSkew: bus.max_length_skew,
      pcbTraceGap: pair.trace_gap,
      maxUncoupledLength: pair.max_uncoupled_length,
    })
  }
  // Named ordered paths may have more than two terminals and therefore no
  // point-to-point source_bus. Preserve their original trace order.
  for (const declaration of differentialPairs) {
    const scope = declaration.getSubcircuit()
    if (subcircuitId && scope.subcircuit_id !== subcircuitId) continue
    if (
      pairs.some(
        (p) =>
          p.name === declaration.name &&
          p.positive.subcircuit_id === scope.subcircuit_id,
      )
    )
      continue
    const props = declaration._parsedProps
    const traces = sourceTraces.filter(
      (t) => t.subcircuit_id === scope.subcircuit_id,
    )
    const selectors = [props.positiveConnection, props.negativeConnection]
    const members = selectors.map((selector) => {
      const named = traces.filter((t) => t.name === selector)
      if (named.length) return { matches: named, selector }
      const port = scope.selectOne<Port>(selector, { type: "port" })
      const id = port?.source_port_id
      return {
        selector,
        port,
        matches: traces.filter(
          (t) => id && t.connected_source_port_ids.includes(id),
        ),
      }
    })
    // Pin selectors are resolved during source checks, including unused,
    // ambiguous and duplicate declarations which have no bus of their own.
    if (sourceBuses && members.every((m) => m.port)) continue
    const [positive, negative] = members.map(({ matches, selector }) => {
      const trace = matches[0]
      if (!trace)
        throw new Error(
          `Could not find source trace for trace name or port selector "${selector}" in differential pair "${declaration.name}"`,
        )
      if (matches.length > 1)
        throw new Error(
          `Trace name or port selector "${selector}" matches multiple source traces for differential pair "${declaration.name}"`,
        )
      if (!trace.subcircuit_connectivity_map_key)
        throw new Error(
          `Source trace "${selector}" does not have a subcircuit connectivity map key for differential pair "${declaration.name}"`,
        )
      return trace
    })
    if (
      positive &&
      negative &&
      !pairs.some((p) => p.positive === positive && p.negative === negative)
    )
      pairs.push({
        name: declaration.name,
        positive,
        negative,
        maxLengthSkew: props.maxLengthSkew,
        pcbTraceGap: props.pcbTraceGap,
        maxUncoupledLength: props.maxUncoupledLength,
      })
  }
  return pairs
}
