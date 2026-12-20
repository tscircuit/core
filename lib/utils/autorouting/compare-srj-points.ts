import type { SingleLayerConnectionPoint } from "./SimpleRouteJson"

const SRJ_POINT_POSITION_TOLERANCE_MM = 1e-6

/**
 * Returns whether two SRJ points carry the same stable endpoint identity.
 *
 * Inputs are physical points in the board-world frame (+X right, +Y top),
 * with coordinates in millimeters. Position and layer are intentionally ignored.
 */
const hasNonEmptyPointId = (
  point: SingleLayerConnectionPoint,
): point is SingleLayerConnectionPoint & { pointId: string } =>
  typeof point.pointId === "string" && point.pointId.length > 0

export const srjPointsHaveSamePointId = (
  first: SingleLayerConnectionPoint,
  second: SingleLayerConnectionPoint,
): boolean =>
  hasNonEmptyPointId(first) &&
  hasNonEmptyPointId(second) &&
  first.pointId === second.pointId

/**
 * Returns whether two SRJ points occupy the same board position and PCB layer.
 *
 * Inputs are physical points in the board-world frame (+X right, +Y top),
 * with coordinates in millimeters. They are positions, not direction vectors.
 */
export const srjPointsHaveSameBoardPositionAndLayer = (
  first: SingleLayerConnectionPoint,
  second: SingleLayerConnectionPoint,
): boolean =>
  Math.abs(first.x - second.x) <= SRJ_POINT_POSITION_TOLERANCE_MM &&
  Math.abs(first.y - second.y) <= SRJ_POINT_POSITION_TOLERANCE_MM &&
  first.layer === second.layer

/**
 * Returns whether two SRJ points refer to the same physical endpoint.
 *
 * Inputs are physical points in the board-world frame (+X right, +Y top),
 * with coordinates in millimeters. When both points have a `pointId`, stable
 * identity is authoritative; otherwise position and PCB layer must match.
 */
export const srjPointsReferToSameEndpoint = (
  first: SingleLayerConnectionPoint,
  second: SingleLayerConnectionPoint,
): boolean =>
  hasNonEmptyPointId(first) && hasNonEmptyPointId(second)
    ? srjPointsHaveSamePointId(first, second)
    : srjPointsHaveSameBoardPositionAndLayer(first, second)
