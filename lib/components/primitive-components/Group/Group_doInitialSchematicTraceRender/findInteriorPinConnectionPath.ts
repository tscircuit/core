import {
  type Bounds,
  type Point,
  getUnitVectorFromDirection,
  segmentToBoundsMinDistance,
} from "@tscircuit/math-utils"
import type { SchematicPort } from "circuit-json"

/**
 * Test a segment in schematic-world mm (+X right, +Y up, right-handed).
 * `from` and `to` are points; `direction` is a unit vector, without translation.
 */
function isForwardPinSegment({
  from,
  to,
  direction,
}: {
  from: Point
  to: Point
  direction: Point
}) {
  return (
    (to.x - from.x) * direction.x + (to.y - from.y) * direction.y > 0 &&
    (to.x - from.x) * direction.y === (to.y - from.y) * direction.x
  )
}

/** Points and bounds use schematic-world mm, +X right, +Y up, right-handed. */
function isInteriorPinSegmentClear({
  from,
  to,
  obstacles,
}: {
  from: Point
  to: Point
  obstacles: Bounds[]
}) {
  return obstacles.every(
    (bounds) => segmentToBoundsMinDistance(from, to, bounds) > 1e-6,
  )
}

/** Return a point in schematic-world mm (+X right, +Y up, right-handed). */
function getRoutingGridPoint({
  node,
  xs,
  ys,
}: {
  node: number
  xs: number[]
  ys: number[]
}): Point {
  return {
    x: xs[node % xs.length]!,
    y: ys[Math.floor(node / xs.length)]!,
  }
}

/**
 * Connect a pin to its solver route in schematic-world mm (+X right, +Y up).
 * All geometry is points or axis-aligned bounds in the same right-handed plane.
 * Keep the first segment in the pin's facing direction. Search only when the
 * straight extension is blocked, using lanes just outside the other pins,
 * stems and net labels instead of drawing through a different electrical net.
 */
export function findInteriorPinConnectionPath({
  port,
  end,
  obstacles,
}: {
  port: Pick<SchematicPort, "center" | "facing_direction">
  end: Point
  obstacles: Bounds[]
}): Point[] | undefined {
  const start = port.center
  const direction = getUnitVectorFromDirection(port.facing_direction ?? "right")
  if (
    isForwardPinSegment({ from: start, to: end, direction }) &&
    isInteriorPinSegmentClear({ from: start, to: end, obstacles })
  ) {
    return [start, end]
  }

  const clearance = 0.1
  const xs = [
    ...new Set([
      start.x,
      start.x + direction.x * 0.05,
      end.x,
      ...obstacles.flatMap((bounds) => [
        bounds.minX - clearance,
        bounds.maxX + clearance,
      ]),
    ]),
  ].sort((a, b) => a - b)
  const ys = [
    ...new Set([
      start.y,
      start.y + direction.y * 0.05,
      end.y,
      ...obstacles.flatMap((bounds) => [
        bounds.minY - clearance,
        bounds.maxY + clearance,
      ]),
    ]),
  ].sort((a, b) => a - b)
  const columns = xs.length
  const startNode = ys.indexOf(start.y) * columns + xs.indexOf(start.x)
  const endNode = ys.indexOf(end.y) * columns + xs.indexOf(end.x)
  const costs = new Map<number, number>([[startNode, 0]])
  const previous = new Map<number, number>()
  const pending = new Set([startNode])
  while (pending.size > 0) {
    let node = -1
    let bestCost = Infinity
    for (const candidate of pending) {
      const point = getRoutingGridPoint({ node: candidate, xs, ys })
      const cost =
        costs.get(candidate)! +
        Math.abs(point.x - end.x) +
        Math.abs(point.y - end.y)
      if (cost < bestCost) {
        node = candidate
        bestCost = cost
      }
    }
    pending.delete(node)
    if (node === endNode) {
      const path: Point[] = []
      let cursor: number | undefined = node
      while (cursor !== undefined) {
        path.push(getRoutingGridPoint({ node: cursor, xs, ys }))
        cursor = previous.get(cursor)
      }
      return path.reverse()
    }
    const from = getRoutingGridPoint({ node, xs, ys })
    const col = node % columns
    const row = Math.floor(node / columns)
    const neighbors = [
      ...(col > 0 ? [node - 1] : []),
      ...(col + 1 < columns ? [node + 1] : []),
      ...(row > 0 ? [node - columns] : []),
      ...(row + 1 < ys.length ? [node + columns] : []),
    ]
    for (const neighbor of neighbors) {
      const to = getRoutingGridPoint({ node: neighbor, xs, ys })
      if (node === startNode && !isForwardPinSegment({ from, to, direction }))
        continue
      if (!isInteriorPinSegmentClear({ from, to, obstacles })) continue
      const cost =
        costs.get(node)! + Math.abs(to.x - from.x) + Math.abs(to.y - from.y)
      if (cost >= (costs.get(neighbor) ?? Infinity)) continue
      costs.set(neighbor, cost)
      previous.set(neighbor, node)
      pending.add(neighbor)
    }
  }
}
