import { distance } from "./geometry"
import { ROUNDED_PAIR_ARC_SAMPLES } from "./paired-arc-sampling"
import type { Point } from "./types"

/** Round new octilinear shared corners before offsetting the rails. Both
 * conductors then follow the same bend at their requested spacing. Preserve
 * endpoints and bends too short for the minimum inner copper clearance. */
export function roundSharedTuningCorners({
  points,
  spacing,
  width,
  clearance,
}: {
  points: Point[]
  spacing: number
  width: number
  clearance: number
}): { points: Point[]; curvedSegments: number[] } {
  const result = [points[0]]
  const curvedSegments: number[] = []
  const radius = (spacing + width + clearance) / 2
  for (let i = 1; i < points.length - 1; i++) {
    const [a, b, c] = points.slice(i - 1, i + 2)
    const before = distance(a, b)
    const after = distance(b, c)
    const u = { x: (b.x - a.x) / before, y: (b.y - a.y) / before }
    const v = { x: (c.x - b.x) / after, y: (c.y - b.y) / after }
    const dot = u.x * v.x + u.y * v.y
    const angle = Math.acos(Math.max(-1, Math.min(1, dot)))
    const trim = radius * Math.tan(angle / 2)
    if (
      !Number.isFinite(trim) ||
      (Math.abs(dot) > 1e-8 && Math.abs(dot - Math.SQRT1_2) > 1e-8) ||
      trim > Math.min(before, after) / 2
    ) {
      result.push(b)
      continue
    }
    const turn = Math.sign(u.x * v.y - u.y * v.x)
    const start = { x: b.x - u.x * trim, y: b.y - u.y * trim }
    const end = { x: b.x + v.x * trim, y: b.y + v.y * trim }
    const origin = {
      x: start.x - u.y * turn * radius,
      y: start.y + u.x * turn * radius,
    }
    const initial = Math.atan2(start.y - origin.y, start.x - origin.x)
    const count = Math.ceil((angle * 2 * ROUNDED_PAIR_ARC_SAMPLES) / Math.PI)
    result.push(start)
    for (let k = 1; k <= count; k++) {
      curvedSegments.push(result.length)
      if (k === count) {
        result.push(end)
        continue
      }
      const current = initial + (turn * angle * k) / count
      result.push({
        x: origin.x + radius * Math.cos(current),
        y: origin.y + radius * Math.sin(current),
      })
    }
  }
  result.push(points.at(-1)!)
  return { points: result, curvedSegments }
}
