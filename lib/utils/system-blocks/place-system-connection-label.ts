import type { Point } from "circuit-json"
import type { SystemRoutingObstacle } from "./find-system-orthogonal-path"

/** Half the estimated glyph height plus halo, in diagram mm. */
const TEXT_HALF_HEIGHT = 2
/** Half the reserved label slot height, in diagram mm. */
const SLOT_HALF_HEIGHT = 2.5

const overlaps = (
  a: SystemRoutingObstacle,
  b: SystemRoutingObstacle,
  margin = 0,
) =>
  a.left < b.right + margin &&
  a.right > b.left - margin &&
  a.bottom < b.top + margin &&
  a.top > b.bottom - margin

/**
 * Choose a label slot on an already routed wire instead of bending the wire to
 * reach a slot. Prefer a slot beside the wire near its midpoint, clear
 * of blocks, other labels and other wires.
 * All geometry is page-centered diagram mm (+X right, +Y up); `width` includes
 * the label's horizontal padding. The result is the slot's center point.
 */
export function placeSystemConnectionLabel({
  route,
  width,
  obstacles,
  labels,
  otherRoutes,
}: {
  route: Point[]
  width: number
  /** Blocks and group headings, padded by the router. */
  obstacles: SystemRoutingObstacle[]
  /** Padded slots of the labels placed so far, which may touch but not overlap. */
  labels: SystemRoutingObstacle[]
  /** Other wires' orthogonal polylines, which must not run through the text. */
  otherRoutes: Point[][]
}): Point {
  const halfWidth = width / 2
  const lengths = route
    .slice(1)
    .map(
      (end, index) =>
        Math.abs(end.x - route[index].x) + Math.abs(end.y - route[index].y),
    )
  const total = lengths.reduce((sum, length) => sum + length, 0)
  const otherSegments = otherRoutes.flatMap((other) =>
    other.slice(1).map((end, index) => [other[index], end] as const),
  )
  let best: { center: Point; cost: number } | undefined
  const consider = (
    center: Point,
    host: number,
    along: number,
    placement: "inline" | "beside" | "detached",
  ) => {
    const slot = {
      left: center.x - halfWidth,
      right: center.x + halfWidth,
      bottom: center.y - SLOT_HALF_HEIGHT,
      top: center.y + SLOT_HALF_HEIGHT,
    }
    // Wires may pass the padded slot in a neighboring 3 mm lane, but not the text.
    const text = {
      left: slot.left + 1,
      right: slot.right - 1,
      bottom: center.y - TEXT_HALF_HEIGHT,
      top: center.y + TEXT_HALF_HEIGHT,
    }
    const crosses = (a: Point, b: Point) =>
      Math.min(a.x, b.x) < text.right &&
      Math.max(a.x, b.x) > text.left &&
      Math.min(a.y, b.y) < text.top &&
      Math.max(a.y, b.y) > text.bottom
    // When nothing is clear, text over a wire still reads; text over a block
    // or over other text does not.
    let conflicts =
      obstacles.filter((r) => overlaps(slot, r, -1.5)).length * 10 +
      labels.filter((r) => overlaps(slot, r)).length * 4
    for (const [a, b] of otherSegments) if (crosses(a, b)) conflicts++
    for (let index = 0; index < lengths.length; index++)
      if (index !== host && crosses(route[index], route[index + 1])) conflicts++
    // Text off its wire must still read as belonging to it: no other wire
    // may be as near to the text as its own.
    const gap = ([a, b]: readonly [Point, Point]) =>
      Math.hypot(
        Math.max(
          0,
          text.left - Math.max(a.x, b.x),
          Math.min(a.x, b.x) - text.right,
        ),
        Math.max(
          0,
          text.bottom - Math.max(a.y, b.y),
          Math.min(a.y, b.y) - text.top,
        ),
      )
    const ownGap = Math.min(
      ...lengths.map((_, index) => gap([route[index], route[index + 1]])),
    )
    const ambiguous =
      placement !== "inline" &&
      otherSegments.some((segment) => gap(segment) < ownGap + 1)
    const cost =
      conflicts * 1000 +
      Math.abs(along - total / 2) +
      (ambiguous ? 300 : 0) +
      { inline: 120, beside: 0, detached: 400 }[placement]
    if (!best || cost < best.cost - 1e-9) best = { center, cost }
  }
  let traveled = 0
  for (let host = 0; host < lengths.length; host++) {
    const start = route[host]
    const end = route[host + 1]
    const horizontal = start.y === end.y
    const axis = horizontal ? "x" : "y"
    // Leave the attachment stub clear for the arrowhead.
    const startInset = host === 0 ? 4 : 1
    const endInset = host === lengths.length - 1 ? 4 : 1
    const extent = horizontal ? halfWidth : SLOT_HALF_HEIGHT
    const direction = Math.sign(end[axis] - start[axis])
    const first = startInset + extent
    const last = lengths[host] - endInset - extent
    const middle = lengths[host] / 2
    const fits = first <= last
    const offsets = !fits
      ? [middle]
      : [
          Math.min(last, Math.max(first, middle)),
          ...Array.from(
            { length: Math.floor((last - first) / 2) + 1 },
            (_, step) => first + step * 2,
          ),
          last,
        ]
    for (const offset of offsets) {
      const anchor = {
        ...start,
        [axis]: start[axis] + direction * offset,
      } as Point
      if (horizontal && fits)
        consider(anchor, host, traveled + offset, "inline")
      // Text that cannot sit on the wire goes beside it.
      for (const side of [1, -1])
        consider(
          horizontal
            ? { x: anchor.x, y: anchor.y + side * 2.6 }
            : { x: anchor.x + side * (halfWidth + 2), y: anchor.y },
          host,
          traveled + offset,
          "beside",
        )
    }
    traveled += lengths[host]
  }
  if (!best || best.cost >= 1000) {
    // No slot on or beside the wire is clear. Look for free space around the
    // wire's midpoint; the cost keeps the text as near to it as possible.
    let remaining = total / 2
    let middle = route[0]
    for (let index = 0; index < lengths.length; index++) {
      if (remaining <= lengths[index]) {
        const start = route[index]
        const end = route[index + 1]
        const t = lengths[index] ? remaining / lengths[index] : 0
        middle = {
          x: start.x + (end.x - start.x) * t,
          y: start.y + (end.y - start.y) * t,
        }
        break
      }
      remaining -= lengths[index]
    }
    for (let dx = -30; dx <= 30; dx += 3)
      for (let dy = -30; dy <= 30; dy += 3)
        consider(
          { x: middle.x + dx, y: middle.y + dy },
          -1,
          total / 2 + Math.abs(dx) + Math.abs(dy),
          "detached",
        )
  }
  return best!.center
}
