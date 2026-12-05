import type { Matrix } from "transformation-matrix"

const QUARTER_TURN_TOLERANCE_DEGREES = 0.01

/**
 * Extracts CCW rotation in degrees from a footprint-local to board-world
 * affine transform (+X right, +Y up, mm, including bottom-layer flipY()).
 * Evaluates the transformed local +X direction (a, b), so translation is
 * ignored. Matches SilkscreenRect._getPcbCcwRotationDegrees.
 */
export function getCcwRotationDegreesFromPcbTransform(
  transform: Pick<Matrix, "a" | "b">,
): number {
  return (Math.atan2(transform.b, transform.a) * 180) / Math.PI
}

/**
 * Resolves axis-aligned dimensions (mm) for rectangles without ccw_rotation in
 * Circuit JSON, swapping width and height on 90/270 deg CCW turns.
 */
export function getQuarterTurnRectSize({
  width,
  height,
  ccwRotationDegrees,
}: {
  width: number
  height: number
  ccwRotationDegrees: number
}): { width: number; height: number } {
  const normalizedDegrees = ((ccwRotationDegrees % 360) + 360) % 360
  const isQuarterTurn =
    Math.abs(normalizedDegrees - 90) < QUARTER_TURN_TOLERANCE_DEGREES ||
    Math.abs(normalizedDegrees - 270) < QUARTER_TURN_TOLERANCE_DEGREES

  return isQuarterTurn ? { width: height, height: width } : { width, height }
}

export function getAxisAlignedSizeFromRotatedRect({
  width,
  height,
  ccwRotationDegrees,
}: {
  width: number
  height: number
  ccwRotationDegrees: number
}) {
  const angleRad = (ccwRotationDegrees * Math.PI) / 180
  const cosAngle = Math.cos(angleRad)
  const sinAngle = Math.sin(angleRad)

  const w2 = width / 2
  const h2 = height / 2

  const xExtent = Math.abs(w2 * cosAngle) + Math.abs(h2 * sinAngle)
  const yExtent = Math.abs(w2 * sinAngle) + Math.abs(h2 * cosAngle)

  return {
    width: xExtent * 2,
    height: yExtent * 2,
    xExtent,
    yExtent,
  }
}
