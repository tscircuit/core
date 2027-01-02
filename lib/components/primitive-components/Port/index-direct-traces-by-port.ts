import { TraceConnectionError } from "lib/errors"
import type { Trace } from "../Trace/Trace"
import type { Port } from "./Port"

/** Preserve trace order and count a port only once per path, even through aliases. */
export function indexDirectTracesByPort(traces: Trace[]) {
  const tracesByPort = new Map<Port, Trace[]>()
  for (const trace of traces) {
    if (trace._couldNotFindPort) continue
    try {
      const { ports } = trace._findConnectedPorts()
      if (!ports) continue
      for (const port of new Set(ports)) {
        const connectedTraces = tracesByPort.get(port)
        if (connectedTraces) connectedTraces.push(trace)
        else tracesByPort.set(port, [trace])
      }
    } catch (error) {
      // SourceTraceRender reports unresolved selectors.
      if (error instanceof TraceConnectionError) continue
      throw error
    }
  }
  return tracesByPort
}
