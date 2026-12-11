import type { Point, PcbTraceRoutePoint } from "circuit-json"

/** Entry or exit in the original PCB frame, with its physical layer. */
export function getRoutePointEndpoint(
  point: PcbTraceRoutePoint,
  side: "start" | "end",
) {
  if (point.route_type === "through_pad") {
    if (side === "start") return { ...point.start, layer: point.start_layer }
    return { ...point.end, layer: point.end_layer }
  }
  if (point.route_type === "wire")
    return { x: point.x, y: point.y, layer: point.layer }
  if (side === "start")
    return { x: point.x, y: point.y, layer: point.from_layer }
  return { x: point.x, y: point.y, layer: point.to_layer }
}

/** Transform positions in PCB mm (+X right, +Y up, +Z above, right-handed). */
export function transformPcbTraceRoute<T extends PcbTraceRoutePoint>(
  route: readonly T[],
  transform: (position: Point) => Point,
): T[] {
  return route.map((point) => {
    if (point.route_type === "through_pad")
      return {
        ...point,
        start: transform(point.start),
        end: transform(point.end),
      }
    return { ...point, ...transform(point) }
  })
}

export const getRoutePointPosition = (point: PcbTraceRoutePoint): Point => {
  if (point.route_type === "through_pad") return point.start
  return { x: point.x, y: point.y }
}

export const getRoutePointPositions = (point: PcbTraceRoutePoint): Point[] => {
  if (point.route_type === "through_pad") return [point.start, point.end]
  return [{ x: point.x, y: point.y }]
}
