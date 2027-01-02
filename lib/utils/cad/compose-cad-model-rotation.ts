import { normalizeDegrees } from "@tscircuit/math-utils"
import type { Point3 } from "circuit-json"
import { mat4 } from "gl-matrix"

const degreesToRadians = (degrees: number) => (degrees * Math.PI) / 180
const radiansToDegrees = (radians: number) => (radians * 180) / Math.PI

const toCanonicalDegrees = (degrees: number) => {
  const normalized = normalizeDegrees(degrees)
  return normalized === 0 ? 0 : normalized
}

/**
 * Extract right-handed intrinsic XYZ Euler angles (Rx * Ry * Rz, matching
 * THREE.Euler(..., "XYZ") and flex-utils rotateVector) in degrees from a
 * column-major rigid rotation matrix.
 */
const extractIntrinsicXyzDegrees = (matrix: mat4): Point3 => {
  const sinY = Math.max(-1, Math.min(1, matrix[8]!))
  const isRegular = Math.abs(sinY) < 1 - 1e-6
  const x = isRegular
    ? Math.atan2(-matrix[9]!, matrix[10]!)
    : Math.atan2(matrix[6]!, matrix[5]!)
  const y = Math.asin(sinY)
  const z = isRegular ? Math.atan2(-matrix[4]!, matrix[0]!) : 0

  return {
    x: toCanonicalDegrees(radiansToDegrees(x)),
    y: toCanonicalDegrees(radiansToDegrees(y)),
    z: toCanonicalDegrees(radiansToDegrees(z)),
  }
}

/**
 * Compose a model-local intrinsic XYZ Euler offset into the component's
 * finalized PCB placement. Inputs and output are intrinsic XYZ Euler angles
 * in degrees (Rx * Ry * Rz, matching THREE.Euler(..., "XYZ")). The output
 * uses Circuit JSON's right-handed board-world frame: +X right, +Y top,
 * +Z above.
 *
 * Transform order applied to a model-local direction:
 *   top:    Rz(pcb) * R_model(offset)
 *   bottom: Rz(pcb) * Ry(180) * R_model(offset)
 *
 * For bottom-layer parts, Ry(180) is factored back out on the left using
 * Ry(180) * Rx(x') * Ry(y') * Rz(z') = Rx(-x') * Ry(180 + y') * Rz(z'),
 * keeping the canonical y = 180 branch for planar Z-only offsets.
 */
export const composeCadModelRotation = ({
  layer,
  pcbCcwRotationDegrees,
  modelCcwRotationOffsetDegrees,
}: {
  layer: "top" | "bottom"
  pcbCcwRotationDegrees: number
  modelCcwRotationOffsetDegrees: Point3
}): Point3 => {
  const isBottomLayer = layer === "bottom"
  const relativeRotation = mat4.create()

  mat4.rotateZ(
    relativeRotation,
    relativeRotation,
    degreesToRadians(
      isBottomLayer ? -pcbCcwRotationDegrees : pcbCcwRotationDegrees,
    ),
  )
  mat4.rotateX(
    relativeRotation,
    relativeRotation,
    degreesToRadians(modelCcwRotationOffsetDegrees.x),
  )
  mat4.rotateY(
    relativeRotation,
    relativeRotation,
    degreesToRadians(modelCcwRotationOffsetDegrees.y),
  )
  mat4.rotateZ(
    relativeRotation,
    relativeRotation,
    degreesToRadians(modelCcwRotationOffsetDegrees.z),
  )

  const euler = extractIntrinsicXyzDegrees(relativeRotation)
  if (!isBottomLayer) {
    return euler
  }

  return {
    x: toCanonicalDegrees(-euler.x),
    y: toCanonicalDegrees(180 + euler.y),
    z: toCanonicalDegrees(euler.z),
  }
}
