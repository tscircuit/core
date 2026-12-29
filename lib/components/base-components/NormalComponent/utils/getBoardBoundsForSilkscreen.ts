import { type Bounds, getBoundingBox } from "@tscircuit/math-utils"
import type { NormalComponent } from "../NormalComponent"

export function getBoardBoundsForSilkscreen(
  component: NormalComponent,
): Bounds | null {
  const { db } = component.root!
  const boardComponent = component._getBoard()
  const pcbBoard = boardComponent?.pcb_board_id
    ? db.pcb_board.get(boardComponent.pcb_board_id)
    : db.pcb_board.list()[0]

  if (!pcbBoard) {
    return null
  }

  if (pcbBoard.outline && pcbBoard.outline.length >= 3) {
    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    for (const pt of pcbBoard.outline) {
      if (pt.x < minX) minX = pt.x
      if (pt.x > maxX) maxX = pt.x
      if (pt.y < minY) minY = pt.y
      if (pt.y > maxY) maxY = pt.y
    }
    if (minX < maxX && minY < maxY) {
      return { minX, maxX, minY, maxY }
    }
  }

  if (
    typeof pcbBoard.width === "number" &&
    pcbBoard.width > 0 &&
    typeof pcbBoard.height === "number" &&
    pcbBoard.height > 0
  ) {
    return getBoundingBox({
      center: pcbBoard.center,
      width: pcbBoard.width,
      height: pcbBoard.height,
    })
  }

  return null
}
