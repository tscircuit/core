import type { AnyCircuitElement, PcbStackup } from "circuit-json"

export function getImportedPcbStackup(
  circuitJson: readonly AnyCircuitElement[] | undefined,
  importedPcbBoard = circuitJson?.find(
    (element) => element.type === "pcb_board",
  ),
) {
  return circuitJson?.find(
    (element): element is PcbStackup =>
      element.type === "pcb_stackup" &&
      element.pcb_board_id === importedPcbBoard?.pcb_board_id,
  )
}
