import type { Matrix } from "transformation-matrix"

/**
 * True when the transform mirrors the plane (negative determinant).
 *
 * A footprint flip and a bottom-side group flip are both reflections, and two
 * of them cancel out. Use this instead of the footprint's own `isFlipped` when
 * extracting a rotation angle from a PCB transform.
 */
export const isTransformReflected = (m: Matrix): boolean =>
  m.a * m.d - m.b * m.c < 0
