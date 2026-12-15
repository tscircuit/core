import { TraceConnectionError } from "lib/errors"
import type { Port } from "../Port"
import type { Trace } from "../Trace/Trace"
import type { Group } from "./Group"

/**
 * The ports of a trace, or none if one of them does not exist. The missing port
 * is reported later, in SourceTraceRender.
 */
const getConnectedPorts = (trace: Trace): Port[] => {
  try {
    return trace._findConnectedPorts().ports ?? []
  } catch (error) {
    if (error instanceof TraceConnectionError) return []
    throw error
  }
}

/**
 * A netlabel creates a trace from its pin to its net. Remove that trace when
 * another trace already connects the pin directly to the net, e.g. one from the
 * component's `connections`, a <trace /> or another netlabel. Two source traces
 * for one connection would make the pin ambiguous for <bus /> and
 * <differentialpair />.
 */
export function Group_doInitialRemoveRedundantNetLabelTraces(
  group: Group<any>,
): void {
  if (!group.isSubcircuit) return

  const traces = group.selectAll<Trace>("trace")
  const netLabelTraces = traces.filter(
    (trace) => trace.parent?.componentName === "NetLabel",
  )
  if (netLabelTraces.length === 0) return

  // Creating the netlabel traces cleared the selector caches
  group.updateOptimizeSelectorCache()

  const redundantTraces = new Set<Trace>()
  for (const netLabelTrace of netLabelTraces) {
    const [port] = getConnectedPorts(netLabelTrace)
    // The port is missing, or the netlabel connects its net to another net
    if (!port) continue

    const [net] = netLabelTrace._findConnectedNets().nets
    const isRedundant = traces.some(
      (trace) =>
        trace !== netLabelTrace &&
        !redundantTraces.has(trace) &&
        getConnectedPorts(trace).includes(port) &&
        trace._isExplicitlyConnectedToNet(net),
    )
    if (isRedundant) redundantTraces.add(netLabelTrace)
  }

  for (const trace of redundantTraces) trace.parent!.remove(trace)
}
