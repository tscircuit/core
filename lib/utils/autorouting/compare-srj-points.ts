import type { SimpleRoutePoint } from "./SimpleRouteJson"

const SRJ_POINT_POSITION_TOLERANCE_MM = 1e-6

/** Copper layers accessible at this board-world point (mm, +X right, +Y up). */
export function getSrjPointLayers(
  point: SimpleRoutePoint,
): readonly string[] {
  return point.layers ?? [point.layer]
}

/**
 * Returns whether two SRJ points carry the same stable endpoint identity.
 *
 * Inputs are physical points in the board-world frame (+X right, +Y top),
 * with coordinates in millimeters. Position and layer are intentionally ignored.
 */
export const srjPointsHaveSamePointId = (
  first: SimpleRoutePoint,
  second: SimpleRoutePoint,
): boolean =>
  first.pointId !== undefined &&
  second.pointId !== undefined &&
  first.pointId === second.pointId

/**
 * Returns whether two SRJ points share a board position and at least one layer.
 *
 * Inputs are physical points in the board-world frame (+X right, +Y top),
 * with coordinates in millimeters. They are positions, not direction vectors.
 */
export const srjPointsHaveSameBoardPositionAndLayer = (
  first: SimpleRoutePoint,
  second: SimpleRoutePoint,
): boolean =>
  Math.abs(first.x - second.x) <= SRJ_POINT_POSITION_TOLERANCE_MM &&
  Math.abs(first.y - second.y) <= SRJ_POINT_POSITION_TOLERANCE_MM &&
  getSrjPointLayers(first).some((layer) =>
    getSrjPointLayers(second).includes(layer),
  )

/**
 * Returns whether two SRJ points refer to the same physical endpoint.
 *
 * Inputs are physical points in the board-world frame (+X right, +Y top),
 * with coordinates in millimeters. When both points have a `pointId`, stable
 * identity is authoritative; otherwise position and PCB layer must match.
 */
export const srjPointsReferToSameEndpoint = (
  first: SimpleRoutePoint,
  second: SimpleRoutePoint,
): boolean =>
  first.pointId !== undefined && second.pointId !== undefined
    ? srjPointsHaveSamePointId(first, second)
    : srjPointsHaveSameBoardPositionAndLayer(first, second)
