import type { PcbTraceRoutePointVia, PcbVia } from "circuit-json"

/**
 * Compare positions in the same right-handed PCB frame (footprint-local for
 * import, board-world for render), in mm with +X right, +Y top, and +Z above.
 */
export function pcbViaCoversRouteVia(
  via: PcbVia,
  point: PcbTraceRoutePointVia,
): boolean {
  return (
    via.x === point.x &&
    via.y === point.y &&
    via.layers.includes(point.from_layer) &&
    via.layers.includes(point.to_layer)
  )
}
