import type { Point } from "./types"
import type { SurfaceBridgeOptions } from "./route-surface-bridge"

export interface SurfaceHistoryContext {
  history: NonNullable<SurfaceBridgeOptions["history"]>
  columns: number
  rows: number
}

/** Wires occupy one layer; a manufactured barrel crosses the physical stack. */
export function getSurfaceHistoryCost(
  { point, layerIndex }: { point: Point; layerIndex?: number },
  { history, columns, rows }: SurfaceHistoryContext,
): number {
  const x = Math.round((point.x - history.bounds.minX) / history.step)
  const y = Math.round((point.y - history.bounds.minY) / history.step)
  if (x < 0 || x >= columns || y < 0 || y >= rows) return 0
  const cell = x + y * columns
  if (layerIndex !== undefined) return history.values[layerIndex]?.[cell] ?? 0
  let cost = 0
  for (const values of history.values) cost = Math.max(cost, values[cell] ?? 0)
  return cost
}
