import type { PcbTrace } from "circuit-json"
import { getRoutePointPositions } from "lib/utils/pcb-trace-route-point-utils"

export const DEFAULT_VIA_LENGTH = 1.6

/**
 * Computes the total length of a PCB trace by summing the lengths of all wire segments
 * and via connections
 * @param route The PCB trace route to measure
 * @returns Length in millimeters
 */
export function getTraceLength(
  route: PcbTrace["route"],
  layerDepths?: Record<string, number>,
): number {
  const routePositions = route.flatMap(getRoutePointPositions)
  let totalLength = 0
  for (const point of route) {
    if (point.route_type !== "via") continue
    const start = layerDepths?.[point.from_layer]
    const end = layerDepths?.[point.to_layer]
    if (start === undefined || end === undefined) {
      totalLength += DEFAULT_VIA_LENGTH
      continue
    }
    totalLength += Math.abs(start - end)
  }

  for (let i = 1; i < routePositions.length; i++) {
    const previousPosition = routePositions[i - 1]
    const position = routePositions[i]
    totalLength += Math.hypot(
      position.x - previousPosition.x,
      position.y - previousPosition.y,
    )
  }

  return totalLength
}
