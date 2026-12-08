import { normalizeDegrees } from "@tscircuit/math-utils"
import type { Point3 } from "circuit-json"
import { mat4 } from "gl-matrix"

/**
 * Compose a model-local Euler offset into the component's finalized PCB
 * placement. Inputs and output are Euler angles in degrees. The output uses
 * Circuit JSON's right-handed board-world frame: +X right, +Y top, +Z above.
 *
 * The model offset and emitted rotation use XYZ Euler order (Rx · Ry · Rz).
 * Model-local directions receive the offset, then the bottom-layer Ry(180)
 * flip, then Rz(pcbRotation). This matches PrimitiveComponent's footprint
 * placement: compose(parentTransform, flipY(), localTransform).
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

  // Preserve the established Euler representation for planar offsets.
  if (
    modelCcwRotationOffsetDegrees.x === 0 &&
    modelCcwRotationOffsetDegrees.y === 0
  ) {
    return {
      x: 0,
      y: isBottomLayer ? 180 : 0,
      z: normalizeDegrees(
        isBottomLayer
          ? modelCcwRotationOffsetDegrees.z - pcbCcwRotationDegrees
          : pcbCcwRotationDegrees + modelCcwRotationOffsetDegrees.z,
      ),
    }
  }

  const rad = Math.PI / 180
  const matrix = mat4.identity(new Float64Array(16))
  mat4.rotateZ(matrix, matrix, pcbCcwRotationDegrees * rad)
  if (isBottomLayer) mat4.rotateY(matrix, matrix, Math.PI)
  mat4.rotateX(matrix, matrix, modelCcwRotationOffsetDegrees.x * rad)
  mat4.rotateY(matrix, matrix, modelCcwRotationOffsetDegrees.y * rad)
  mat4.rotateZ(matrix, matrix, modelCcwRotationOffsetDegrees.z * rad)

  // Extract XYZ Euler angles, including the gimbal-lock case. gl-matrix stores
  // matrices column-major; these indices correspond to Three.js's XYZ order.
  const y = Math.asin(Math.max(-1, Math.min(1, matrix[8])))
  const cosY = Math.hypot(matrix[0], matrix[4])
  const x =
    cosY > 1e-10
      ? Math.atan2(-matrix[9], matrix[10])
      : Math.atan2(matrix[6], matrix[5])
  const z = cosY > 1e-10 ? Math.atan2(-matrix[4], matrix[0]) : 0

  return { x: x / rad, y: y / rad, z: normalizeDegrees(z / rad) }
}
