import type { PcbBoard } from "circuit-json"
import type { IsolatedCircuit } from "lib/IsolatedCircuit"

export function hasImplicitPcbStackup(
  pcb_board_id: PcbBoard["pcb_board_id"],
  root: Pick<IsolatedCircuit, "children"> | null | undefined,
): boolean {
  return (
    root?.children.some((child) => {
      if (child.componentName !== "Board") {
        return hasImplicitPcbStackup(pcb_board_id, child)
      }
      const board = child._getBoard()
      return (
        board?._hasImplicitPcbStackup === true &&
        board.pcb_board_id === pcb_board_id
      )
    }) ?? false
  )
}
