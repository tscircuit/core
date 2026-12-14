import {
  type Bounds,
  type Point,
  segmentToBoundsMinDistance,
} from "@tscircuit/math-utils"
import type { SchematicPort } from "circuit-json"

/**
 * Connect a pin to its solver route in schematic-world mm (+X right, +Y up).
 * All geometry is points or axis-aligned bounds in the same right-handed plane.
 * Keep the first segment in the pin's facing direction. Search only when the
 * straight extension is blocked, using lanes just outside the other pins,
 * stems and net labels instead of drawing through a different electrical net.
 */
export function findInteriorPinConnectionPath(
  port: Pick<SchematicPort, "center" | "facing_direction">,
  end: Point,
  obstacles: Bounds[],
): Point[] | undefined {
  const start = port.center
  const direction = {
    right: { x: 1, y: 0 },
    left: { x: -1, y: 0 },
    up: { x: 0, y: 1 },
    down: { x: 0, y: -1 },
  }[port.facing_direction ?? "right"]
  const isForward = (from: Point, to: Point) =>
    (to.x - from.x) * direction.x + (to.y - from.y) * direction.y > 0 &&
    (to.x - from.x) * direction.y === (to.y - from.y) * direction.x
  const isClear = (from: Point, to: Point) =>
    obstacles.every(
      (bounds) => segmentToBoundsMinDistance(from, to, bounds) > 1e-6,
    )
  if (isForward(start, end) && isClear(start, end)) {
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
  const pointAt = (node: number): Point => ({
    x: xs[node % columns]!,
    y: ys[Math.floor(node / columns)]!,
  })
  const startNode = ys.indexOf(start.y) * columns + xs.indexOf(start.x)
  const endNode = ys.indexOf(end.y) * columns + xs.indexOf(end.x)
  const costs = new Map<number, number>([[startNode, 0]])
  const previous = new Map<number, number>()
  const pending = new Set([startNode])
  while (pending.size > 0) {
    let node = -1
    let bestCost = Infinity
    for (const candidate of pending) {
      const point = pointAt(candidate)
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
        path.push(pointAt(cursor))
        cursor = previous.get(cursor)
      }
      return path.reverse()
    }
    const from = pointAt(node)
    const col = node % columns
    const row = Math.floor(node / columns)
    const neighbors = [
      ...(col > 0 ? [node - 1] : []),
      ...(col + 1 < columns ? [node + 1] : []),
      ...(row > 0 ? [node - columns] : []),
      ...(row + 1 < ys.length ? [node + columns] : []),
    ]
    for (const neighbor of neighbors) {
      const to = pointAt(neighbor)
      if (node === startNode && !isForward(from, to)) continue
      if (!isClear(from, to)) continue
      const cost =
        costs.get(node)! + Math.abs(to.x - from.x) + Math.abs(to.y - from.y)
      if (cost >= (costs.get(neighbor) ?? Infinity)) continue
      costs.set(neighbor, cost)
      previous.set(neighbor, node)
      pending.add(neighbor)
    }
  }
}
