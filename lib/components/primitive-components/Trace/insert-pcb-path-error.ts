import type { Trace } from "./Trace"
import type { PcbPathRouteError } from "./get-route-for-pcb-path"

interface InsertPcbPathErrorInput {
  trace: Trace
  error: PcbPathRouteError
  pathIndex?: number
}

export const insertPcbPathError = ({
  trace,
  error,
  pathIndex,
}: InsertPcbPathErrorInput): void => {
  const pathName =
    pathIndex === undefined ? "pcbPath" : `pcbPaths[${pathIndex}]`
  let message: string
  switch (error.type) {
    case "unresolved_selector":
      message = `Could not resolve ${pathName} selector "${error.selector}" for ${trace.getDisplayName()}`
      break
    case "invalid_selector":
      message = error.message
      break
    case "no_shared_copper_layer":
      message = `${pathName} for ${trace.getDisplayName()} has no shared copper layer between its ports. Add an explicit via to change layers.`
      break
  }

  trace.root!.db.pcb_trace_error.insert({
    error_type: "pcb_trace_error",
    source_trace_id: trace.source_trace_id!,
    message,
    pcb_trace_id: trace.pcb_trace_id!,
    pcb_component_ids: [],
    pcb_port_ids:
      error.type === "no_shared_copper_layer"
        ? error.ports.map((port) => port.pcb_port_id!)
        : [],
    subcircuit_id: trace.getSubcircuit().subcircuit_id ?? undefined,
  })
}
