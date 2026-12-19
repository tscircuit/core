import type { AnyCircuitElement } from "circuit-json"
import { su } from "@tscircuit/circuit-json-util"
import type { EditTraceHintEvent } from "@tscircuit/props"

export const applyTraceHintEditEvent = (
  circuitJson: AnyCircuitElement[],
  edit_event: EditTraceHintEvent,
): AnyCircuitElement[] => {
  const hintId = edit_event.pcb_trace_hint_id
  // A new hint can omit its ID. In that case replace only the hint for this port.
  const existingTraceHint =
    hintId == null ? undefined : su(circuitJson).pcb_trace_hint.get(hintId)

  if (existingTraceHint) {
    // biome-ignore lint: Parameter reassignment
    circuitJson = circuitJson.map((e) =>
      e.type === "pcb_trace_hint" && e.pcb_trace_hint_id === hintId
        ? {
            ...e,
            route: edit_event.route,
          }
        : e,
    )
  } else {
    const pcbPort = su(circuitJson).pcb_port.get(edit_event.pcb_port_id!)
    // biome-ignore lint: Parameter reassignment
    circuitJson = circuitJson
      .filter(
        (e) =>
          !(
            e.type === "pcb_trace_hint" &&
            e.pcb_port_id === edit_event.pcb_port_id
          ),
      )
      .concat([
        {
          type: "pcb_trace_hint",
          pcb_trace_hint_id: edit_event.pcb_trace_hint_id!,
          route: edit_event.route,
          pcb_port_id: edit_event.pcb_port_id!,
          pcb_component_id: pcbPort?.pcb_component_id!,
        },
      ])
  }

  return circuitJson
}
