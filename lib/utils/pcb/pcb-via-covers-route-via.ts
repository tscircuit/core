import type { PcbTraceRoutePointVia, PcbVia } from "circuit-json"

// Layout math leaves float noise (0.1 + 0.2 = 0.30000000000000004 mm).
const POSITION_TOLERANCE_MM = 1e-6

/**
 * Compare positions in the same right-handed PCB frame (footprint-local for
 * import, board-world for render), in mm with +X right, +Y top, and +Z above.
 */
export function pcbViaCoversRouteVia(
  via: PcbVia,
  point: PcbTraceRoutePointVia,
): boolean {
  return (
    Math.hypot(via.x - point.x, via.y - point.y) < POSITION_TOLERANCE_MM &&
    via.layers.includes(point.from_layer) &&
    via.layers.includes(point.to_layer)
  )
}
