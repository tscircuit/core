import type { Net } from "../Net"
import type { NetLabel } from "../NetLabel"
import type { Port } from "../Port"
import { Trace } from "../Trace/Trace"
import { selectPortForTrace } from "../Trace/trace-utils/select-port-for-trace"
import type { Group } from "./Group"

/**
 * Remove the traces that the netlabels of this subcircuit created for a port
 * that another trace already connects directly to the same net: one created
 * from a component's `connections`, a <trace />, or one of another netlabel.
 * A second source trace for the same connection would make the port ambiguous
 * for <bus /> and <differentialpair />.
 *
 * A footprint that loads asynchronously adds ports, so this has to run again
 * once it is loaded. It always runs before SourceTraceRender, so the removed
 * traces never have a source trace.
 */
export function Group_removeRedundantNetLabelTraces(group: Group<any>): void {
  if (!group.isSubcircuit) return

  const netLabelTraces = new Set(
    group
      .selectAll<NetLabel>("netlabel")
      .flatMap((netLabel) => netLabel.children)
      .filter((child): child is Trace => child instanceof Trace),
  )
  if (netLabelTraces.size === 0) return

  const otherTraces = group
    .selectAll<Trace>("trace")
    .filter((trace) => !netLabelTraces.has(trace))

  // The selector caches are empty after a trace was added, or stale after a
  // footprint was loaded
  group.updateOptimizeSelectorCache()

  const connectedPortsByNet = new Map<Net, Set<Port>>()
  const redundantTraces: Trace[] = []
  // The other traces go first: they can have a name and routing props to keep
  for (const trace of [...otherTraces, ...netLabelTraces]) {
    const nets = trace
      .getTracePathNetSelectors()
      .map((selector) => group.selectOne<Net>(selector, { type: "net" }))
      .filter((net) => net !== null)
    if (nets.length === 0) continue

    const portSelectors = trace.getTracePortPathSelectors()
    const ports = portSelectors
      .map((selector) => selectPortForTrace(group, selector))
      .filter((port) => port !== null)
    // A trace with a missing port does not connect anything
    if (ports.length !== portSelectors.length) continue

    if (
      netLabelTraces.has(trace) &&
      ports.length > 0 &&
      ports.every((port) =>
        nets.every((net) => connectedPortsByNet.get(net)?.has(port)),
      )
    ) {
      redundantTraces.push(trace)
      continue
    }

    for (const net of nets) {
      const connectedPorts = connectedPortsByNet.get(net) ?? new Set()
      for (const port of ports) connectedPorts.add(port)
      connectedPortsByNet.set(net, connectedPorts)
    }
  }

  for (const trace of redundantTraces) trace.parent!.remove(trace)
}
