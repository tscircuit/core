import { VIA_IN_PAD_TOLERANCE_MM } from "./via-in-pad-tolerance-mm"

type BoardPoint = { x: number; y: number }

/** True when two board-world points are the same position. */
export function isSamePosition(a: BoardPoint, b: BoardPoint): boolean {
  return Math.hypot(a.x - b.x, a.y - b.y) < VIA_IN_PAD_TOLERANCE_MM
}
