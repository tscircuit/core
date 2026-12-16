import { getAccumulatedPcbTracesWithStageOutputReplacements } from "lib/components/primitive-components/Group/get-accumulated-pcb-traces-with-stage-output-replacements"
import type { SimpleRouteJson, SimplifiedPcbTrace } from "./SimpleRouteJson"

/** Suggested board-world XY paths (mm, +X right, +Y up) remain movable
 * until their own routing stage accepts them. */
export function preparePendingRoutingTraces({
  input,
  traces,
}: {
  input: SimpleRouteJson
  traces: SimplifiedPcbTrace[]
}): { input: SimpleRouteJson; used: SimplifiedPcbTrace[] } {
  const names = new Set(input.connections.map((connection) => connection.name))
  const used = traces
    .filter(
      (trace) => trace.connection_name && names.has(trace.connection_name),
    )
    .map((trace) => ({ ...trace, isFixed: false }))
  return {
    input: {
      ...input,
      traces: getAccumulatedPcbTracesWithStageOutputReplacements({
        accumulatedPcbTraces: input.traces ?? [],
        stageOutputPcbTraces: used,
      }),
    },
    used,
  }
}
