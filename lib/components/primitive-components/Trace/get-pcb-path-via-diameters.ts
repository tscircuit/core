import type { PcbStyle } from "@tscircuit/props"
import { getViaDiameterDefaults } from "lib/utils/pcbStyle/getViaDiameterDefaults"
import type { Trace } from "./Trace"

export const getPcbPathViaDiameters = (trace: Trace) => {
  const pcbStyle: PcbStyle | undefined =
    trace.getInheritedMergedProperty("pcbStyle")
  // The owning board has already resolved its minimums, including an
  // inferred pad diameter when only the drill was configured.
  const boardId = trace._getBoard()?.pcb_board_id
  const board = boardId ? trace.root!.db.pcb_board.get(boardId) : undefined
  return getViaDiameterDefaults({
    viaHoleDiameter: pcbStyle?.viaHoleDiameter ?? board?.min_via_hole_diameter,
    viaPadDiameter: pcbStyle?.viaPadDiameter ?? board?.min_via_pad_diameter,
  })
}
