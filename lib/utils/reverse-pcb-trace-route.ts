import type { Trace as BusLanesTrace } from "@tscircuit/bus-lanes-solver"
import type { PcbTrace } from "circuit-json"

/**
 * Reverse a Circuit JSON PCB route without changing its physical copper.
 *
 * Constant-mode wire widths are stored on the first point of each segment, so
 * they must be remapped to preserve each physical segment. Interpolated-mode
 * widths are point-local and reverse with their points.
 */
export const reversePcbTraceRoute = (
  route: PcbTrace["route"],
  routeThicknessMode: PcbTrace["route_thickness_mode"] = "constant",
): PcbTrace["route"] => {
  const reversedRoute = route
    .slice()
    .reverse()
    .map((point, reversedIndex) => {
      if (point.route_type === "wire") {
        const { start_width, end_width, width_interpolation_mode, ...wire } =
          point
        return wire
      }
      if (
        point.route_type === "via" &&
        reversedIndex > 0 &&
        reversedIndex < route.length - 1
      ) {
        return {
          ...point,
          from_layer: point.to_layer,
          to_layer: point.from_layer,
        }
      }
      if (point.route_type !== "through_pad") return { ...point }

      return {
        ...point,
        start: point.end,
        end: point.start,
        start_layer: point.end_layer,
        end_layer: point.start_layer,
      }
    })

  if (routeThicknessMode === "constant") {
    for (
      let reversedIndex = 0;
      reversedIndex < reversedRoute.length - 1;
      reversedIndex++
    ) {
      const reversedStart = reversedRoute[reversedIndex]
      const reversedEnd = reversedRoute[reversedIndex + 1]
      if (
        reversedStart?.route_type !== "wire" ||
        reversedEnd?.route_type !== "wire" ||
        reversedStart.layer !== reversedEnd.layer
      ) {
        continue
      }

      const originalSegmentStart = route[route.length - reversedIndex - 2]
      if (originalSegmentStart?.route_type === "wire") {
        reversedStart.width = originalSegmentStart.width
      }
    }

    // The last point of a run starts no segment. Give it the width of the
    // copper that reaches it, since the width at the other end may not fit.
    for (let index = 1; index < reversedRoute.length; index++) {
      const previous = reversedRoute[index - 1]
      const point = reversedRoute[index]
      const next = reversedRoute[index + 1]
      if (point.route_type !== "wire" || previous.route_type !== "wire") {
        continue
      }
      if (previous.layer !== point.layer) continue
      if (next?.route_type === "wire" && next.layer === point.layer) continue
      point.width = previous.width
    }
  }

  // Taper metadata belongs to the outgoing segment, not its original point.
  for (let index = 0; index < route.length - 1; index++) {
    const start = route[index]
    const end = route[index + 1]
    if (start.route_type !== "wire" || !start.width_interpolation_mode) continue
    if (end.route_type !== "wire" || end.layer !== start.layer) continue
    const reversedStart = reversedRoute[route.length - index - 2]
    if (reversedStart.route_type !== "wire") continue
    Object.assign(reversedStart, {
      width: start.end_width,
      start_width: start.end_width,
      end_width: start.start_width,
      width_interpolation_mode: start.width_interpolation_mode,
    })
  }
  return reversedRoute
}

/** Keep route-indexed coupling and curve labels on the same physical copper
 * after reversing a route in board-world mm (+X right, +Y up). */
export function getReversedPcbTraceRouteIndices({
  routePointCount,
  trace,
}: {
  routePointCount: number
  trace: Pick<BusLanesTrace, "coupledSection" | "curvedSegments">
}): Pick<BusLanesTrace, "coupledSection" | "curvedSegments"> {
  return {
    coupledSection: trace.coupledSection && [
      routePointCount - 1 - trace.coupledSection[1],
      routePointCount - 1 - trace.coupledSection[0],
    ],
    curvedSegments: trace.curvedSegments
      ?.map((segment) => routePointCount - segment)
      .sort((first, second) => first - second),
  }
}
