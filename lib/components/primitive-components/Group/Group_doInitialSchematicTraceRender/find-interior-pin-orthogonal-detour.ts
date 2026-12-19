import {
  type Bounds,
  pointToSegmentDistance,
  segmentToBoundsMinDistance,
  segmentToSegmentMinDistance,
} from "@tscircuit/math-utils"
import { getSchematicNetLabelTextWidth } from "lib/utils/schematic/computeSchematicNetLabelCenter"
import { getNetLabelTextBounds } from "./getNetLabelTextBounds"
import type { SchematicPortId } from "./port-id-types"
import type { Point } from "./segment-intersection"

const ALIGN_EPS = 1e-3
const PIN_CONNECTION_DISTANCE_TOLERANCE = 1e-6
const DETOUR_BOX_MARGIN = 0.1
const DETOUR_PORT_CLEARANCE = 0.1
const DETOUR_STEM_CLEARANCE = 0.05
const DETOUR_PIN_LABEL_CLEARANCE = 0.04
const DETOUR_NET_LABEL_CLEARANCE = 0.08
const DETOUR_COMPONENT_CLEARANCE = 0.05
const DETOUR_TRACE_PARALLEL_CLEARANCE = 0.08
const DETOUR_TRACE_VERTEX_CLEARANCE = 0.05
const RENDERED_NET_LABEL_HALF_THICKNESS_MM = 0.1

export type FacingDirection = "up" | "down" | "left" | "right"

export interface SiblingPortObstacle {
  schematicPortId: SchematicPortId
  sourcePortId?: string
  connectivityKey?: string
  center: Point
  facingDirection?: FacingDirection
  stemSegment?: { from: Point; to: Point }
  pinLabelBounds?: Bounds
  netLabelBounds?: Bounds
}

export interface DetourRoutingObstacles {
  netLabelObstacles: Array<{
    bounds: Bounds
    connectivityKey?: string
  }>
  componentObstacles: Array<{
    schematicComponentId: string
    bounds: Bounds
  }>
  traceObstacles: Array<{
    points: Point[]
    connectivityKey?: string
  }>
}

export const getAnchoredNetLabelObstacleBounds = (args: {
  anchorPosition?: Point
  anchorSide?: "top" | "bottom" | "left" | "right"
  center: Point
  text: string
}): Bounds => {
  const { anchorPosition, anchorSide, center, text } = args
  if (!anchorPosition || !anchorSide) {
    return getNetLabelTextBounds({ center, text })
  }
  const width = getSchematicNetLabelTextWidth({ text })
  const h = RENDERED_NET_LABEL_HALF_THICKNESS_MM
  switch (anchorSide) {
    case "left":
      return {
        minX: anchorPosition.x,
        maxX: anchorPosition.x + width,
        minY: anchorPosition.y - h,
        maxY: anchorPosition.y + h,
      }
    case "right":
      return {
        minX: anchorPosition.x - width,
        maxX: anchorPosition.x,
        minY: anchorPosition.y - h,
        maxY: anchorPosition.y + h,
      }
    case "bottom":
      return {
        minX: anchorPosition.x - h,
        maxX: anchorPosition.x + h,
        minY: anchorPosition.y,
        maxY: anchorPosition.y + width,
      }
    case "top":
      return {
        minX: anchorPosition.x - h,
        maxX: anchorPosition.x + h,
        minY: anchorPosition.y - width,
        maxY: anchorPosition.y,
      }
  }
}

export const getPinLabelObstacleBounds = (args: {
  center: Point
  facingDirection?: FacingDirection
  stemSegment?: { from: Point; to: Point }
  displayPinLabel?: string
}): Bounds | undefined => {
  const { center, facingDirection, stemSegment, displayPinLabel } = args
  if (!displayPinLabel || !facingDirection) return undefined

  let innerEnd = center
  if (stemSegment) {
    const dFrom = Math.hypot(
      stemSegment.from.x - center.x,
      stemSegment.from.y - center.y,
    )
    const dTo = Math.hypot(
      stemSegment.to.x - center.x,
      stemSegment.to.y - center.y,
    )
    innerEnd = dFrom >= dTo ? stemSegment.from : stemSegment.to
  }

  const labelSpan = 0.1 + 0.11 * displayPinLabel.length
  const halfTextHeight = 0.075
  switch (facingDirection) {
    case "right":
      return {
        minX: innerEnd.x - labelSpan,
        maxX: innerEnd.x,
        minY: innerEnd.y - halfTextHeight,
        maxY: innerEnd.y + halfTextHeight,
      }
    case "left":
      return {
        minX: innerEnd.x,
        maxX: innerEnd.x + labelSpan,
        minY: innerEnd.y - halfTextHeight,
        maxY: innerEnd.y + halfTextHeight,
      }
    case "up":
      return {
        minX: innerEnd.x - 0.055 * displayPinLabel.length,
        maxX: innerEnd.x + 0.055 * displayPinLabel.length,
        minY: innerEnd.y - 0.22,
        maxY: innerEnd.y,
      }
    case "down":
      return {
        minX: innerEnd.x - 0.055 * displayPinLabel.length,
        maxX: innerEnd.x + 0.055 * displayPinLabel.length,
        minY: innerEnd.y,
        maxY: innerEnd.y + 0.22,
      }
  }
}

const simplifyOrthogonalPolyline = (points: Point[]): Point[] => {
  const deduped: Point[] = []
  for (const pt of points) {
    const prev = deduped[deduped.length - 1]
    if (!prev || Math.hypot(pt.x - prev.x, pt.y - prev.y) > 1e-6) {
      deduped.push({ x: pt.x, y: pt.y })
    }
  }
  if (deduped.length <= 2) return deduped

  const simplified: Point[] = [deduped[0]!]
  for (let i = 1; i < deduped.length - 1; i++) {
    const prev = simplified[simplified.length - 1]!
    const curr = deduped[i]!
    const next = deduped[i + 1]!
    const cross =
      (curr.x - prev.x) * (next.y - curr.y) -
      (curr.y - prev.y) * (next.x - curr.x)
    if (Math.abs(cross) <= 1e-7) {
      continue
    }
    simplified.push(curr)
  }
  simplified.push(deduped[deduped.length - 1]!)
  return simplified
}

const doesSegmentOverlapOwnStem = (args: {
  from: Point
  to: Point
  center: Point
  ownStemSegment?: { from: Point; to: Point }
}): boolean => {
  const { from, to, center, ownStemSegment } = args
  if (!ownStemSegment) return false

  const dFromStem = Math.hypot(
    ownStemSegment.from.x - center.x,
    ownStemSegment.from.y - center.y,
  )
  const dToStem = Math.hypot(
    ownStemSegment.to.x - center.x,
    ownStemSegment.to.y - center.y,
  )
  const innerStemEnd =
    dFromStem >= dToStem ? ownStemSegment.from : ownStemSegment.to
  const stemDx = innerStemEnd.x - center.x
  const stemDy = innerStemEnd.y - center.y
  if (Math.hypot(stemDx, stemDy) <= 1e-6) return false

  const fromAtCenter = Math.hypot(from.x - center.x, from.y - center.y) <= 1e-4
  const toAtCenter = Math.hypot(to.x - center.x, to.y - center.y) <= 1e-4

  if (fromAtCenter || toAtCenter) {
    const other = fromAtCenter ? to : from
    const segDx = other.x - center.x
    const segDy = other.y - center.y
    const cross = Math.abs(segDx * stemDy - segDy * stemDx)
    const dot = segDx * stemDx + segDy * stemDy
    return cross <= 1e-6 && dot > 1e-9
  }

  return (
    segmentToSegmentMinDistance(
      from,
      to,
      ownStemSegment.from,
      ownStemSegment.to,
    ) <= DETOUR_STEM_CLEARANCE
  )
}

const getParallelOverlapLength = (
  a1: number,
  a2: number,
  b1: number,
  b2: number,
): number => {
  const minA = Math.min(a1, a2)
  const maxA = Math.max(a1, a2)
  const minB = Math.min(b1, b2)
  const maxB = Math.max(b1, b2)
  return Math.max(0, Math.min(maxA, maxB) - Math.max(minA, minB))
}

const isPointSharedWithOtherSameNetPaths = (
  point: Point,
  rawTracePoints: Point[],
  connectedTracePaths: Point[][],
): boolean => {
  for (const path of connectedTracePaths) {
    if (path === rawTracePoints) continue
    const matchesSameRawValues =
      path.length === rawTracePoints.length &&
      path.every(
        (pt, idx) =>
          Math.hypot(
            pt.x - rawTracePoints[idx]!.x,
            pt.y - rawTracePoints[idx]!.y,
          ) <= 1e-6,
      )
    if (matchesSameRawValues) continue
    for (let i = 0; i < path.length - 1; i++) {
      if (
        pointToSegmentDistance(point, path[i]!, path[i + 1]!) <=
        PIN_CONNECTION_DISTANCE_TOLERANCE
      ) {
        return true
      }
    }
  }
  return false
}

const computeManhattanLength = (points: Point[]): number => {
  let total = 0
  for (let i = 0; i < points.length - 1; i++) {
    total +=
      Math.abs(points[i + 1]!.x - points[i]!.x) +
      Math.abs(points[i + 1]!.y - points[i]!.y)
  }
  return total
}

/**
 * Finds a collision-free orthogonal detour from an interior custom-symbol pin
 * `center` out through `bounds` at a shifted lateral coordinate so the wire
 * reaches the pin without crossing sibling ports, pin stems, pin labels, or
 * net labels.
 */
export function findInteriorPinOrthogonalDetour(args: {
  pathFromBlockedEndpoint: Point[]
  rawTracePoints: Point[]
  center: Point
  bounds: Bounds
  portId: SchematicPortId
  schematicComponentId?: string
  sourcePortId?: string
  connectivityKey?: string
  facingDirection?: FacingDirection
  ownStemSegment?: { from: Point; to: Point }
  siblingPortObstaclesByComponentId?: Map<string, SiblingPortObstacle[]>
  connectedTracePaths: Point[][]
  detourObstacles?: DetourRoutingObstacles
}): Point[] | null {
  const {
    pathFromBlockedEndpoint,
    rawTracePoints,
    center,
    bounds,
    portId,
    schematicComponentId,
    sourcePortId,
    connectivityKey,
    facingDirection,
    ownStemSegment,
    siblingPortObstaclesByComponentId,
    connectedTracePaths,
    detourObstacles,
  } = args

  if (pathFromBlockedEndpoint.length < 2) return null
  const p0 = pathFromBlockedEndpoint[0]!
  const p1 = pathFromBlockedEndpoint[1]!
  const p2 = pathFromBlockedEndpoint[2]
  const farTerminal =
    pathFromBlockedEndpoint[pathFromBlockedEndpoint.length - 1]!

  const isHorizontalProjection =
    Math.abs(center.y - p0.y) <= ALIGN_EPS &&
    Math.abs(p0.x - center.x) > ALIGN_EPS
  const isVerticalProjection =
    !isHorizontalProjection &&
    Math.abs(center.x - p0.x) <= ALIGN_EPS &&
    Math.abs(p0.y - center.y) > ALIGN_EPS

  if (!isHorizontalProjection && !isVerticalProjection) return null

  const toUV = isHorizontalProjection
    ? (p: Point) => ({ u: p.x, v: p.y })
    : (p: Point) => ({ u: p.y, v: p.x })
  const fromUV = isHorizontalProjection
    ? (u: number, v: number): Point => ({ x: u, y: v })
    : (u: number, v: number): Point => ({ x: v, y: u })
  const boundsUV = isHorizontalProjection
    ? {
        minU: bounds.minX,
        maxU: bounds.maxX,
        minV: bounds.minY,
        maxV: bounds.maxY,
      }
    : {
        minU: bounds.minY,
        maxU: bounds.maxY,
        minV: bounds.minX,
        maxV: bounds.maxX,
      }

  const centerUV = toUV(center)
  const p0UV = toUV(p0)
  const p1UV = toUV(p1)
  const p2UV = p2 ? toUV(p2) : undefined
  const dirSign = p0UV.u > centerUV.u ? 1 : -1

  const facingUV = (() => {
    if (!facingDirection) return { du: 0, dv: 0 }
    if (isHorizontalProjection) {
      if (facingDirection === "right") return { du: 1, dv: 0 }
      if (facingDirection === "left") return { du: -1, dv: 0 }
      if (facingDirection === "up") return { du: 0, dv: 1 }
      return { du: 0, dv: -1 }
    }
    if (facingDirection === "up") return { du: 1, dv: 0 }
    if (facingDirection === "down") return { du: -1, dv: 0 }
    if (facingDirection === "right") return { du: 0, dv: 1 }
    return { du: 0, dv: -1 }
  })()

  const siblings =
    schematicComponentId && siblingPortObstaclesByComponentId
      ? (siblingPortObstaclesByComponentId.get(schematicComponentId) ?? [])
      : []

  const doesSegmentCollide = (from: Point, to: Point): boolean => {
    if (Math.hypot(to.x - from.x, to.y - from.y) <= 1e-6) return false

    if (doesSegmentOverlapOwnStem({ from, to, center, ownStemSegment })) {
      return true
    }

    for (const sibling of siblings) {
      if (sibling.schematicPortId === portId) continue
      if (sibling.sourcePortId && sibling.sourcePortId === sourcePortId) {
        continue
      }
      if (
        connectivityKey &&
        sibling.connectivityKey &&
        sibling.connectivityKey === connectivityKey
      ) {
        continue
      }
      if (
        pointToSegmentDistance(sibling.center, from, to) <=
        DETOUR_PORT_CLEARANCE
      ) {
        return true
      }
      if (
        sibling.stemSegment &&
        segmentToSegmentMinDistance(
          from,
          to,
          sibling.stemSegment.from,
          sibling.stemSegment.to,
        ) <= DETOUR_STEM_CLEARANCE
      ) {
        return true
      }
      if (
        sibling.pinLabelBounds &&
        segmentToBoundsMinDistance(from, to, sibling.pinLabelBounds) <=
          DETOUR_PIN_LABEL_CLEARANCE
      ) {
        return true
      }
      if (
        sibling.netLabelBounds &&
        segmentToBoundsMinDistance(from, to, sibling.netLabelBounds) <=
          DETOUR_NET_LABEL_CLEARANCE
      ) {
        return true
      }
    }

    if (detourObstacles) {
      for (const labelObs of detourObstacles.netLabelObstacles) {
        if (
          connectivityKey &&
          labelObs.connectivityKey &&
          labelObs.connectivityKey === connectivityKey
        ) {
          continue
        }
        if (
          segmentToBoundsMinDistance(from, to, labelObs.bounds) <=
          DETOUR_NET_LABEL_CLEARANCE
        ) {
          return true
        }
      }

      const touchesFarTerminal =
        Math.hypot(from.x - farTerminal.x, from.y - farTerminal.y) <= 1e-4 ||
        Math.hypot(to.x - farTerminal.x, to.y - farTerminal.y) <= 1e-4
      for (const compObs of detourObstacles.componentObstacles) {
        if (compObs.schematicComponentId === schematicComponentId) continue
        if (
          touchesFarTerminal &&
          segmentToBoundsMinDistance(
            farTerminal,
            farTerminal,
            compObs.bounds,
          ) <= 1e-3
        ) {
          continue
        }
        if (
          segmentToBoundsMinDistance(from, to, compObs.bounds) <=
          DETOUR_COMPONENT_CLEARANCE
        ) {
          return true
        }
      }

      const isSegHorizontal = Math.abs(from.y - to.y) <= ALIGN_EPS
      const isSegVertical = Math.abs(from.x - to.x) <= ALIGN_EPS
      for (const traceObs of detourObstacles.traceObstacles) {
        if (traceObs.points === rawTracePoints) continue
        const matchesRawTrace =
          traceObs.points.length === rawTracePoints.length &&
          traceObs.points.every(
            (pt, idx) =>
              Math.hypot(
                pt.x - rawTracePoints[idx]!.x,
                pt.y - rawTracePoints[idx]!.y,
              ) <= 1e-6,
          )
        if (matchesRawTrace) continue

        const isSameNet =
          Boolean(connectivityKey) &&
          traceObs.connectivityKey === connectivityKey

        for (let i = 0; i < traceObs.points.length - 1; i++) {
          const q1 = traceObs.points[i]!
          const q2 = traceObs.points[i + 1]!
          const isOtherHorizontal = Math.abs(q1.y - q2.y) <= ALIGN_EPS
          const isOtherVertical = Math.abs(q1.x - q2.x) <= ALIGN_EPS

          if (isSegHorizontal && isOtherHorizontal) {
            const distY = Math.abs(from.y - q1.y)
            const overlapX = getParallelOverlapLength(from.x, to.x, q1.x, q2.x)
            if (isSameNet) {
              if (distY <= 1e-4 && overlapX > 1e-4) return true
            } else if (
              distY <= DETOUR_TRACE_PARALLEL_CLEARANCE &&
              overlapX >= -DETOUR_TRACE_PARALLEL_CLEARANCE
            ) {
              return true
            }
          } else if (isSegVertical && isOtherVertical) {
            const distX = Math.abs(from.x - q1.x)
            const overlapY = getParallelOverlapLength(from.y, to.y, q1.y, q2.y)
            if (isSameNet) {
              if (distX <= 1e-4 && overlapY > 1e-4) return true
            } else if (
              distX <= DETOUR_TRACE_PARALLEL_CLEARANCE &&
              overlapY >= -DETOUR_TRACE_PARALLEL_CLEARANCE
            ) {
              return true
            }
          } else if (!isSameNet) {
            if (
              pointToSegmentDistance(q1, from, to) <=
                DETOUR_TRACE_VERTEX_CLEARANCE ||
              pointToSegmentDistance(q2, from, to) <=
                DETOUR_TRACE_VERTEX_CLEARANCE ||
              pointToSegmentDistance(from, q1, q2) <=
                DETOUR_TRACE_VERTEX_CLEARANCE ||
              pointToSegmentDistance(to, q1, q2) <=
                DETOUR_TRACE_VERTEX_CLEARANCE
            ) {
              return true
            }
          }
        }
      }
    }

    return false
  }

  const stubOffsets =
    facingUV.du === dirSign
      ? [0.15, 0.1, 0]
      : facingUV.du === -dirSign
        ? [-0.15, -0.1, 0]
        : [0]

  const minTurnU = boundsUV.minU + 0.08
  const maxTurnU = boundsUV.maxU - 0.08
  const minLaneV = boundsUV.minV + DETOUR_BOX_MARGIN
  const maxLaneV = boundsUV.maxV - DETOUR_BOX_MARGIN
  if (minLaneV > maxLaneV) return null

  const laneDeltas = [
    0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.2, 1.4, 0.2,
  ]

  const p0Shared = isPointSharedWithOtherSameNetPaths(
    p0,
    rawTracePoints,
    connectedTracePaths,
  )
  const p1Shared = isPointSharedWithOtherSameNetPaths(
    p1,
    rawTracePoints,
    connectedTracePaths,
  )

  const exitsPerpendicularly =
    !p0Shared &&
    Math.abs(p1UV.v - p0UV.v) <= ALIGN_EPS &&
    (p1UV.u - p0UV.u) * dirSign > ALIGN_EPS
  const exitsAlongBoxEdge =
    !p0Shared &&
    Math.abs(p1UV.u - p0UV.u) <= ALIGN_EPS &&
    Math.abs(p1UV.v - p0UV.v) > ALIGN_EPS

  let bestPath: Point[] | null = null
  let bestScore = Number.POSITIVE_INFINITY

  for (const stubOffset of stubOffsets) {
    const uTurn = Number((centerUV.u + dirSign * stubOffset).toFixed(4))
    if (stubOffset !== 0 && (uTurn < minTurnU || uTurn > maxTurnU)) continue
    const hasFacingStub =
      (facingUV.du === dirSign && stubOffset > 0) ||
      (facingUV.du === -dirSign && stubOffset < 0)

    for (const delta of laneDeltas) {
      for (const sign of [-1, 1] as const) {
        const vLane = Number((centerUV.v + sign * delta).toFixed(4))
        if (vLane < minLaneV || vLane > maxLaneV) continue

        const baseLeadPoints: Point[] = [center]
        if (Math.abs(uTurn - centerUV.u) > 1e-6) {
          baseLeadPoints.push(fromUV(uTurn, centerUV.v))
        }
        baseLeadPoints.push(fromUV(uTurn, vLane))

        const candidateVariants: Array<{
          segmentsToValidate: Array<[Point, Point]>
          fullPath: Point[]
        }> = []

        if (exitsPerpendicularly) {
          if (p2UV && !p1Shared && Math.abs(p2UV.u - p1UV.u) <= ALIGN_EPS) {
            const joinPt = fromUV(p1UV.u, vLane)
            const lead = [...baseLeadPoints, joinPt]
            const segs: Array<[Point, Point]> = []
            for (let i = 0; i < lead.length - 1; i++) {
              segs.push([lead[i]!, lead[i + 1]!])
            }
            const minOrigV = Math.min(p1UV.v, p2UV.v)
            const maxOrigV = Math.max(p1UV.v, p2UV.v)
            if (vLane < minOrigV - ALIGN_EPS || vLane > maxOrigV + ALIGN_EPS) {
              segs.push([joinPt, p1])
            }
            candidateVariants.push({
              segmentsToValidate: segs,
              fullPath: [...lead, ...pathFromBlockedEndpoint.slice(2)],
            })
          }

          const exteriorGap = Math.abs(p1UV.u - p0UV.u)
          const stepOut = Math.min(0.25, 0.5 * exteriorGap)
          if (stepOut >= 0.12) {
            const uJoin = Number((p0UV.u + dirSign * stepOut).toFixed(4))
            const exitCorner = fromUV(uJoin, vLane)
            const returnOnOriginal = fromUV(uJoin, p1UV.v)
            const lead = [...baseLeadPoints, exitCorner, returnOnOriginal]
            const segs: Array<[Point, Point]> = []
            for (let i = 0; i < lead.length - 1; i++) {
              segs.push([lead[i]!, lead[i + 1]!])
            }
            candidateVariants.push({
              segmentsToValidate: segs,
              fullPath: [...lead, ...pathFromBlockedEndpoint.slice(1)],
            })
          }
        } else if (exitsAlongBoxEdge) {
          const edgeJoin = fromUV(p0UV.u, vLane)
          const lead = [...baseLeadPoints, edgeJoin]
          const segs: Array<[Point, Point]> = []
          for (let i = 0; i < lead.length - 1; i++) {
            segs.push([lead[i]!, lead[i + 1]!])
          }
          const minOrigV = Math.min(p0UV.v, p1UV.v)
          const maxOrigV = Math.max(p0UV.v, p1UV.v)
          if (vLane < minOrigV - ALIGN_EPS || vLane > maxOrigV + ALIGN_EPS) {
            segs.push([edgeJoin, p0])
          } else {
            // Ensure remaining edge segment from edgeJoin to p1 is also clear
            segs.push([edgeJoin, p1])
          }
          candidateVariants.push({
            segmentsToValidate: segs,
            fullPath: [...lead, ...pathFromBlockedEndpoint.slice(1)],
          })
        }

        for (const variant of candidateVariants) {
          if (
            variant.segmentsToValidate.some(([segFrom, segTo]) =>
              doesSegmentCollide(segFrom, segTo),
            )
          ) {
            continue
          }

          const simplified = simplifyOrthogonalPolyline(variant.fullPath)
          const manhattan = Number(
            computeManhattanLength(simplified).toFixed(6),
          )
          const bends = Math.max(0, simplified.length - 2)
          const score =
            manhattan +
            0.02 * bends -
            (hasFacingStub ? 0.05 : 0) +
            (delta < 0.3 ? 0.04 : 0) +
            0.001 * delta

          if (score < bestScore) {
            bestScore = score
            bestPath = simplified
          }
        }
      }
    }
  }

  return bestPath
}
