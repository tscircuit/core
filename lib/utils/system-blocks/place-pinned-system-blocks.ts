import type { Point } from "circuit-json"
import type { SystemBlockName } from "./collect-system-blocks"
import type { SystemBlockBounds } from "./route-system-blocks"

export interface SystemBlockPlacement extends SystemBlockBounds {
  name: SystemBlockName
  pin: Partial<Point>
}

/**
 * Place sibling centers in containing-page/group mm (+X right, +Y up).
 * Reserve fully pinned boxes first, then one-axis pins, then free boxes.
 * Dagre supplies preferred positions. Translate the automatic layout toward
 * the pins so moving a whole row does not leave free neighbors behind.
 */
export function placePinnedSystemBlocks(
  boxes: SystemBlockPlacement[],
  gap: number,
) {
  const offset = { x: 0, y: 0 }
  for (const axis of ["x", "y"] as const) {
    const shifts = boxes
      .flatMap(({ pin, center }) =>
        pin[axis] === undefined ? [] : [pin[axis] - center[axis]],
      )
      .sort((a, b) => a - b)
    if (shifts.length) offset[axis] = shifts[Math.floor(shifts.length / 2)]
  }
  const pinCount = (box: SystemBlockPlacement) =>
    Number(box.pin.x !== undefined) + Number(box.pin.y !== undefined)
  const placed: SystemBlockPlacement[] = []
  for (const box of [...boxes].sort((a, b) => pinCount(b) - pinCount(a))) {
    const preferred = {
      x: box.pin.x ?? box.center.x + offset.x,
      y: box.pin.y ?? box.center.y + offset.y,
    }
    const overlaps = (
      point: Point,
      other: SystemBlockPlacement,
      clearance: number,
    ) =>
      Math.abs(point.x - other.center.x) + 1e-8 <
        (box.width + other.width) / 2 + clearance &&
      Math.abs(point.y - other.center.y) + 1e-8 <
        (box.height + other.height) / 2 + clearance
    if (pinCount(box) === 2) {
      const conflict = placed.find((other) => overlaps(preferred, other, 0))
      if (conflict)
        throw new Error(
          `Pinned system blocks "${conflict.name}" and "${box.name}" overlap`,
        )
    } else if (placed.some((other) => overlaps(preferred, other, gap))) {
      // Boundary candidates along a free axis always include a clear position
      // beyond the outermost sibling. Choose the smallest legal displacement.
      const candidates: Point[] = []
      for (const other of placed) {
        for (const sign of [-1, 1]) {
          if (box.pin.x === undefined)
            candidates.push({
              x: other.center.x + sign * ((other.width + box.width) / 2 + gap),
              y: preferred.y,
            })
          if (box.pin.y === undefined)
            candidates.push({
              x: preferred.x,
              y:
                other.center.y + sign * ((other.height + box.height) / 2 + gap),
            })
        }
      }
      const distance = (p: Point) =>
        Math.hypot(p.x - preferred.x, p.y - preferred.y)
      const nearest = candidates
        .sort((a, b) => distance(a) - distance(b))
        .find((p) => placed.every((other) => !overlaps(p, other, gap)))!
      Object.assign(preferred, nearest)
    }
    box.center = preferred
    placed.push(box)
  }
}
