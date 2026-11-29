import type { AnyCircuitElement, PcbNoteText } from "circuit-json"

/** Annotate the native PCB view with the actual emitted error sentences.
 * Notes use board-world points in mm (+X right, +Y up); no copper is changed.
 */
export const getTracePortErrorSnapshot = (
  circuitJson: AnyCircuitElement[],
): AnyCircuitElement[] => {
  const sentences = circuitJson
    .filter((element) => element.type === "source_trace_not_connected_error")
    .flatMap((error) => error.message.split(". "))
  const notes: PcbNoteText[] = sentences.map((text, index) => ({
    type: "pcb_note_text",
    pcb_note_text_id: `pcb_note_text_trace_port_error_${index}`,
    text,
    anchor_position: { x: 0, y: 4 - index * 3 },
    anchor_alignment: "center",
    font: "tscircuit2024",
    font_size: 1.5,
    layer: "top",
    color: "#f4f4f4",
  }))
  return [...circuitJson, ...notes]
}
