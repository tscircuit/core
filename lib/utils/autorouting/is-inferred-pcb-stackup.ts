import type { PcbStackup } from "circuit-json"
import type { IsolatedCircuit } from "lib/IsolatedCircuit"
import type { Board } from "lib/components/normal-components/Board/Board"
import { getImportedPcbStackup } from "lib/components/normal-components/Board/get-imported-pcb-stackup"

export function isInferredPcbStackup(
  stackup: PcbStackup,
  liveCircuit?: Pick<IsolatedCircuit, "children"> | null,
): boolean {
  return (
    liveCircuit?.children.some((child) => {
      if (child.componentName !== "Board") {
        return isInferredPcbStackup(stackup, child)
      }

      const board = child as Board
      if (board.pcb_board_id !== stackup.pcb_board_id) return false
      const { fabricatorPreset, circuitJson } = board.props
      return !fabricatorPreset && !getImportedPcbStackup(circuitJson)
    }) ?? false
  )
}
