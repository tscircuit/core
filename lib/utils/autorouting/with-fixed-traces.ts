import type { SimpleRouteJson, SimplifiedPcbTrace } from "./SimpleRouteJson"

type PcbTraceId = SimplifiedPcbTrace["pcb_trace_id"]

/**
 * Protect copper in the solver input. Callers can track newly applied locks
 * when they need to remove them from traces copied into the solver output.
 * Route points remain in board-world mm (+X right, +Y up, +Z above,
 * right-handed); no coordinates or layer spans are transformed.
 */
export function withFixedTraces(
  input: SimpleRouteJson,
  fixedTraceIds: ReadonlySet<PcbTraceId>,
  newlyFixed?: Set<PcbTraceId>,
): SimpleRouteJson {
  if (fixedTraceIds.size === 0) return input
  if (!input.traces?.some((trace) => fixedTraceIds.has(trace.pcb_trace_id))) {
    return input
  }

  return {
    ...input,
    traces: input.traces.map((trace) => {
      if (trace.isFixed || !fixedTraceIds.has(trace.pcb_trace_id)) return trace
      newlyFixed?.add(trace.pcb_trace_id)
      return { ...trace, isFixed: true }
    }),
  }
}
