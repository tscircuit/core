import { jlcMinTolerances } from "@tscircuit/jlcpcb-manufacturing-specs"
import type { SimpleRouteJson, SimplifiedPcbTrace } from "./SimpleRouteJson"

type PcbTraceId = SimplifiedPcbTrace["pcb_trace_id"]

const DEFAULT_FIXED_TRACE_WIDTH_MM = jlcMinTolerances.min_trace_width ?? 0.1

const isPositiveFiniteWidth = (width: unknown): width is number =>
  typeof width === "number" && Number.isFinite(width) && width > 0

const hasInvalidFixedRoutePointWidth = (
  route: SimplifiedPcbTrace["route"],
): boolean =>
  route.some(
    (point) =>
      (point.route_type === "wire" ||
        point.route_type === "through_obstacle") &&
      !isPositiveFiniteWidth(point.width),
  )

/**
 * Keep manual and saved copper as fixed traces for subsequent solvers.
 * Route points remain in board-world mm (+X right, +Y up, +Z above,
 * right-handed); no coordinates or layer spans are transformed.
 * Non-positive or non-finite wire widths on fixed traces are normalized to
 * `input.minTraceWidth` (or `jlcMinTolerances.min_trace_width`) so downstream
 * solvers never divide by zero or reject immutable copper.
 */
export function withFixedTraces(
  input: SimpleRouteJson,
  fixedTraceIds: ReadonlySet<PcbTraceId>,
): SimpleRouteJson {
  if (fixedTraceIds.size === 0) return input
  if (!input.traces?.some((trace) => fixedTraceIds.has(trace.pcb_trace_id))) {
    return input
  }

  const fallbackWidth = isPositiveFiniteWidth(input.minTraceWidth)
    ? input.minTraceWidth
    : DEFAULT_FIXED_TRACE_WIDTH_MM

  return {
    ...input,
    traces: input.traces.map((trace) => {
      if (!fixedTraceIds.has(trace.pcb_trace_id)) return trace
      if (!hasInvalidFixedRoutePointWidth(trace.route)) {
        return { ...trace, isFixed: true }
      }
      return {
        ...trace,
        isFixed: true,
        route: trace.route.map((point) => {
          if (
            (point.route_type === "wire" ||
              point.route_type === "through_obstacle") &&
            !isPositiveFiniteWidth(point.width)
          ) {
            return { ...point, width: fallbackWidth }
          }
          return point
        }),
      }
    }),
  }
}
