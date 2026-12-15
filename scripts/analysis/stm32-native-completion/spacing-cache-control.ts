import { CopperIndex } from "./copper-index"
import { distance, pointSegmentDistanceToPoints } from "./geometry"
import type { SimpleRouteJson, Trace, Wire } from "./types"

type PairGeometryKey = string
interface SharedPairSpacingReport {
  connectionNames: NonNullable<SimpleRouteJson["differentialPairs"]>[number]["connectionNames"]
  requestedGapMm: number | null
  sharedSectionPresent: boolean
  minEdgeGapMm: number | null
  maxEdgeGapMm: number | null
  maxSamplingErrorMm: number | null
  sharedCopperMm: number[] | null
  maxAllowedEdgeGapMm: number | null
  matched: boolean
}
const reports = new Map<PairGeometryKey, SharedPairSpacingReport>()
/** Check both rails across the entire declared shared corridor, including
 * meanders. Package approaches remain outside this corridor. A 45-degree
 * miter increases nearest-rail distance by sec(22.5 degrees); allow that
 * geometric effect, but never allow independently wandering rails. */
export function sharedPairSpacingReports(
  input: SimpleRouteJson,
  traces: Trace[],
) {
  return (input.differentialPairs ?? []).map((pair) => {
    const rails = pair.connectionNames.map((name) =>
      traces.find(
        (t) => t.connection_name === name || t.source_trace_id === name,
      ),
    )
    const key=JSON.stringify([pair,input.minTraceToPadEdgeClearance,input.defaultObstacleMargin,rails]);
    if(reports.has(key))return {...structuredClone(reports.get(key)!),connectionNames:pair.connectionNames};
    const paths = rails.map((t) =>
      t?.coupledSection
        ? t.route.slice(t.coupledSection[0], t.coupledSection[1] + 1)
        : [],
    )
    const valid =
      rails.every(
        (t) =>
          t?.coupledSection?.length === 2 &&
          t.coupledSection.every(Number.isInteger) &&
          t.coupledSection[0] >= 0 &&
          t.coupledSection[1] < t.route.length &&
          t.coupledSection[0] < t.coupledSection[1],
      ) &&
      paths.every(
        (path) =>
          path.length >= 2 &&
          path.every(
            (p) =>
              p.route_type === "wire" &&
              Number.isFinite(p.x) &&
              Number.isFinite(p.y) &&
              Number.isFinite(p.width) &&
              p.width > 0,
          ),
      ) &&
      paths
        .flat()
        .every((p) => (p as Wire).layer === (paths[0][0] as Wire)?.layer)
    const required =
      pair.traceGap !== undefined || pair.maxUncoupledLength !== undefined
    const gap =
      pair.traceGap ??
      input.minTraceToPadEdgeClearance ??
      input.defaultObstacleMargin ??
      0.075
    const base = {
      connectionNames: pair.connectionNames,
      requestedGapMm: pair.traceGap ?? null,
    }
    if (!valid)
      return {
        ...base,
        sharedSectionPresent: false,
        minEdgeGapMm: null,
        maxEdgeGapMm: null,
        maxSamplingErrorMm: null,
        sharedCopperMm: null,
        maxAllowedEdgeGapMm: null,
        matched: !required,
      }
    const widths = paths.map((path) => (path[0] as Wire).width)
    if (
      paths.some((path, side) =>
        path.some((p) => Math.abs((p as Wire).width - widths[side]) > 1e-8),
      )
    )
      return {
        ...base,
        sharedSectionPresent: false,
        minEdgeGapMm: null,
        maxEdgeGapMm: null,
        maxSamplingErrorMm: null,
        sharedCopperMm: null,
        maxAllowedEdgeGapMm: null,
        matched: !required,
      }
    const halfWidths = (widths[0] + widths[1]) / 2
    const maxAllowedEdgeGapMm =
      (halfWidths + gap) / Math.cos(Math.PI / 8) - halfWidths + 0.002
    let min = Infinity,
      max = -Infinity,
      maxSamplingErrorMm = 0
    const sharedCopperMm = [0, 0]
    for (let side = 0; side < 2; side++) {
      const path = paths[side] as Wire[],
        mate = rails[1 - side]!.route
      const segments = mate.slice(1).flatMap((v, index) => {
        const u = mate[index]
        return u.route_type === "wire" &&
          v.route_type === "wire" &&
          u.layer === path[0].layer &&
          v.layer === path[0].layer
          ? [{ a: u, b: v, radius: u.width / 2, layer: u.layer, owners: [] }]
          : []
      })
      const index = new CopperIndex(segments)
      for (let i = 1; i < path.length; i++) {
        const a = path[i - 1],
          b = path[i],
          span = distance(a, b)
        const steps = Math.max(1, Math.ceil(span / 0.002))
        sharedCopperMm[side] += span
        // Distance to a polyline is 1-Lipschitz. Include the half-interval
        // error bound so an excursion between samples cannot pass.
        maxSamplingErrorMm = Math.max(maxSamplingErrorMm, span / (2 * steps))
        for (let j = 0; j < steps; j++) {
          const fraction = (j + 0.5) / steps
          const p = {
            x: a.x + (b.x - a.x) * fraction,
            y: a.y + (b.y - a.y) * fraction,
          }
          const separation =
            index.distanceToPoint(
              p,
              (segment) =>
                pointSegmentDistanceToPoints(p, segment.a, segment.b) -
                segment.radius,
            ) -
            a.width / 2
          min = Math.min(min, separation)
          max = Math.max(max, separation)
        }
      }
    }
    const report = {
      ...base,
      sharedSectionPresent: true,
      minEdgeGapMm: min,
      maxEdgeGapMm: max,
      maxSamplingErrorMm,
      sharedCopperMm,
      maxAllowedEdgeGapMm,
      matched:
        !required ||
        (sharedCopperMm.every((n) => n > 0) &&
          max + maxSamplingErrorMm <= maxAllowedEdgeGapMm),
    };if(reports.size>=256)reports.delete(reports.keys().next().value!);reports.set(key,structuredClone(report));return report
  })
}
