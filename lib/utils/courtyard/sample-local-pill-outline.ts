import type { Point } from "circuit-json"

const CORNER_ARC_SEGMENTS = 8
const POINT_DEDUP_EPSILON_MM = 1e-9

/**
 * Samples the counter-clockwise perimeter of a pill (rounded rectangle)
 * centered at `{ x: 0, y: 0 }` in the primitive's footprint-local PCB frame:
 * right-handed, `+X` right, `+Y` top, `+Z` above the board, with all distances
 * in mm.
 *
 * Every returned vertex is a point and picks up rotation, layer flip, and
 * parent translation when transformed into the board-world PCB frame.
 */
export function sampleLocalPillOutline({
  width,
  height,
  radius,
}: {
  width: number
  height: number
  radius: number
}): Point[] {
  const halfWidth = width / 2
  const halfHeight = height / 2
  const clampedRadius = Math.min(Math.max(radius, 0), halfWidth, halfHeight)

  if (clampedRadius <= POINT_DEDUP_EPSILON_MM) {
    return [
      { x: -halfWidth, y: -halfHeight },
      { x: halfWidth, y: -halfHeight },
      { x: halfWidth, y: halfHeight },
      { x: -halfWidth, y: halfHeight },
    ]
  }

  const cornerArcDefinitions = [
    {
      centerX: halfWidth - clampedRadius,
      centerY: -halfHeight + clampedRadius,
      startAngleRadians: -Math.PI / 2,
    },
    {
      centerX: halfWidth - clampedRadius,
      centerY: halfHeight - clampedRadius,
      startAngleRadians: 0,
    },
    {
      centerX: -halfWidth + clampedRadius,
      centerY: halfHeight - clampedRadius,
      startAngleRadians: Math.PI / 2,
    },
    {
      centerX: -halfWidth + clampedRadius,
      centerY: -halfHeight + clampedRadius,
      startAngleRadians: Math.PI,
    },
  ]

  const localOutlineVertices: Point[] = []
  for (const cornerArc of cornerArcDefinitions) {
    for (let step = 0; step <= CORNER_ARC_SEGMENTS; step++) {
      const angleRadians =
        cornerArc.startAngleRadians +
        (step * (Math.PI / 2)) / CORNER_ARC_SEGMENTS
      const candidateVertex: Point = {
        x: cornerArc.centerX + clampedRadius * Math.cos(angleRadians),
        y: cornerArc.centerY + clampedRadius * Math.sin(angleRadians),
      }
      const previousVertex =
        localOutlineVertices[localOutlineVertices.length - 1]
      if (
        !previousVertex ||
        Math.hypot(
          candidateVertex.x - previousVertex.x,
          candidateVertex.y - previousVertex.y,
        ) > POINT_DEDUP_EPSILON_MM
      ) {
        localOutlineVertices.push(candidateVertex)
      }
    }
  }

  if (
    localOutlineVertices.length > 1 &&
    Math.hypot(
      localOutlineVertices[0]!.x -
        localOutlineVertices[localOutlineVertices.length - 1]!.x,
      localOutlineVertices[0]!.y -
        localOutlineVertices[localOutlineVertices.length - 1]!.y,
    ) <= POINT_DEDUP_EPSILON_MM
  ) {
    localOutlineVertices.pop()
  }

  return localOutlineVertices
}
