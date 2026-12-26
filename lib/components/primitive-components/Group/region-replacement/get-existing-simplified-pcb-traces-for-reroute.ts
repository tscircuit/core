import { getFullConnectivityMapFromCircuitJson } from "circuit-json-to-connectivity-map"
import type { SimplifiedPcbTrace } from "lib/utils/autorouting/SimpleRouteJson"
import {
  buildNetTraceClearanceLookup,
  hasDeclaredNetTraceClearance,
  resolveNetTraceClearanceForIds,
} from "lib/utils/autorouting/apply-net-trace-clearances-to-srj"
import type { Group } from "../Group"
import { convertPcbTraceToSimplifiedPcbTrace } from "./convert-pcb-trace-to-simplified-pcb-trace"
import { getExistingPcbTracesForReroute } from "./get-existing-pcb-traces-for-reroute"

/**
 * Builds the simplified trace seed list passed to capacity-autorouter when a
 * region reroute needs to preserve all existing traces outside the region.
 */
export function getExistingSimplifiedPcbTracesForReroute(
  group: Group<any>,
): SimplifiedPcbTrace[] {
  const existingTraces = getExistingPcbTracesForReroute(group)
  if (existingTraces.length === 0) return []

  const allElements = group.root?.db.toArray() ?? []
  if (!hasDeclaredNetTraceClearance(allElements)) {
    return existingTraces.map(convertPcbTraceToSimplifiedPcbTrace)
  }

  const lookup = buildNetTraceClearanceLookup({
    elements: allElements,
    connMap: getFullConnectivityMapFromCircuitJson(allElements),
  })

  return existingTraces.map((trace) => {
    const simplified = convertPcbTraceToSimplifiedPcbTrace(trace)
    const routePortIds = trace.route.flatMap((point) =>
      point.route_type === "wire"
        ? [point.start_pcb_port_id, point.end_pcb_port_id]
        : [],
    )
    const resolvedClearance = resolveNetTraceClearanceForIds(lookup, [
      trace.pcb_trace_id,
      trace.source_trace_id,
      simplified.connection_name,
      ...(simplified.connectsTo ?? []),
      ...routePortIds,
    ])
    if (resolvedClearance === undefined) return simplified
    return { ...simplified, minTraceClearance: resolvedClearance }
  })
}
