import type { CircuitJsonUtilObjects } from "@tscircuit/circuit-json-util"
import type { PcbBoard } from "circuit-json"

export const getOwningPcbBoardForSubcircuit = (
  db: CircuitJsonUtilObjects,
  subcircuitId: string,
): { board: PcbBoard | null; subcircuitIsBoard: boolean } => {
  const visitedSubcircuitIds = new Set<string>()
  let currentSubcircuitId: string | null = subcircuitId
  let isRequestedSubcircuit = true

  while (
    currentSubcircuitId &&
    !visitedSubcircuitIds.has(currentSubcircuitId)
  ) {
    visitedSubcircuitIds.add(currentSubcircuitId)
    const sourceGroup = db.source_group.getWhere({
      subcircuit_id: currentSubcircuitId,
    })
    const sourceBoard = sourceGroup
      ? db.source_board.getWhere({
          source_group_id: sourceGroup.source_group_id,
        })
      : undefined
    if (sourceBoard) {
      return {
        board:
          db.pcb_board.getWhere({
            source_board_id: sourceBoard.source_board_id,
          }) ?? null,
        subcircuitIsBoard: isRequestedSubcircuit,
      }
    }
    currentSubcircuitId = sourceGroup?.parent_subcircuit_id ?? null
    isRequestedSubcircuit = false
  }

  return { board: null, subcircuitIsBoard: false }
}
