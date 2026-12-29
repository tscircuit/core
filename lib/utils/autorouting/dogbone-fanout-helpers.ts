import type { Obstacle as CapacityObstacle } from "@tscircuit/capacity-autorouter"
import type { DogboneFanoutSolverInput as PublishedDogboneFanoutSolverInput } from "@tscircuit/dogbone-solver"
import type { PcbPort, SourceTrace } from "circuit-json"
import type {
  Obstacle,
  SimpleRouteBounds,
  SimpleRouteJson,
  SimplifiedPcbTrace,
  SingleLayerConnectionPoint,
} from "./SimpleRouteJson"

const EPSILON = 1e-6
const GEOMETRY_TOLERANCE = 1e-9

export type PcbPortId = PcbPort["pcb_port_id"]
export type PcbComponentId = NonNullable<Obstacle["componentId"]>
export type SourceTraceId = SourceTrace["source_trace_id"]

/** Point in right-handed board-world coordinates in mm (+X right, +Y up, +Z above). */
export interface BoardPointMm {
  x: number
  y: number
}

/** Unit direction vector in board-world XY plane (+X right, +Y up), dimensionless. */
interface UnitVector2D {
  x: number
  y: number
}

/** Copper wire segment in right-handed board-world coordinates in mm (+X right, +Y up). */
export interface DogboneWireSegment {
  start: BoardPointMm
  end: BoardPointMm
  width: number
  layer: string
}

export interface DogboneBlockingSegment {
  connectionIndex: number
  segment: DogboneWireSegment
}

export interface DogboneBlockingVia {
  connectionIndex: number
  center: BoardPointMm
  diameter: number
  spanLayers: readonly string[]
}

/** Serializable board-world points in mm: +X right, +Y up, +Z above,
 * right-handed. Pad placement, rotation, and reflection have already been applied. */
export interface DogboneFanoutSolverInput {
  input: SimpleRouteJson | PublishedDogboneFanoutSolverInput["input"]
  fanoutRoutingLayers?: string[]
}

export interface DogboneFanoutTrace extends SimplifiedPcbTrace {
  source_trace_id?: SourceTraceId
}

export interface DogboneSolverCallbacks {
  onSolverStarted?: (event: {
    solverName: "DogboneFanoutSolver"
    solverParams: DogboneFanoutSolverInput
    solverConstructorArgs: [DogboneFanoutSolverInput]
  }) => void
  onSolverEnded?: (event: {
    solverName: "DogboneFanoutSolver"
    solved: boolean
    failed: boolean
    iterations: number
    error: string | null
  }) => void
}

/** Solved local dogbone escape in board-world mm (+X right, +Y up), starting at
 * the source port and ending at the via center. */
export interface DogboneEscapePath {
  via: BoardPointMm
  wirePoints: BoardPointMm[]
  segments: DogboneWireSegment[]
}

export interface DogboneConnectionTarget {
  targetIndex: number
  port: {
    pcb_port_id: PcbPortId
    pcb_component_id: PcbComponentId
    x: number
    y: number
  }
  portLabel: string
  sourceLayer: string
  targetLayer: string
  sourceObstacle: CapacityObstacle
  sourceTraceId?: SourceTraceId
}

export interface DogboneClearanceRules {
  traceWidth: number
  traceClearance: number
  viaPadClearance: number
  viaToViaCopperClearance: number
  viaDiameter: number
  holeDiameter: number
  holeClearance: number
  boardEdgeClearance: number
  bounds: SimpleRouteBounds
  obstacles: readonly CapacityObstacle[]
  blockingSegments: readonly DogboneBlockingSegment[]
  blockingVias: readonly DogboneBlockingVia[]
}

interface CandidateRejectionStats {
  bounds: number
  ownComponentPads: number
  otherComponentNames: Set<string>
  otherObstacles: number
  routedCopper: number
}

interface PathCandidate {
  targetIndex: number
  via: BoardPointMm
  wirePoints: BoardPointMm[]
  segments: DogboneWireSegment[]
  sourceLayer: string
}

export interface PerimeterComponentSolveResult {
  pathsByTargetIndex: Map<number, DogboneEscapePath> | null
  zeroCandidateTargets: Array<{
    portLabel: string
    rejections: CandidateRejectionStats
  }>
  conflictingPortLabel?: string
}

const RAW_ID_PREFIX_PATTERN =
  /^(?:pcb_|source_|schematic_|cad_|subcircuit_|breakout:|saved_fanout_|dogbone_|unnamed_)/i

export function sanitizeReadableLabel(
  raw: string | undefined | null,
): string | undefined {
  if (!raw) return undefined
  const normalized = raw
    .trim()
    .replace(/^\./, "")
    .replace(/\s*>\s*\./g, ".")
    .replace(/\s*>\s*/g, ".")
    .replace(/\.\.+/g, ".")
  if (!normalized || RAW_ID_PREFIX_PATTERN.test(normalized)) return undefined
  const parts = normalized.split(".")
  if (
    parts.some(
      (part) =>
        !part || RAW_ID_PREFIX_PATTERN.test(part) || /^port_\d+$/i.test(part),
    )
  ) {
    return undefined
  }
  return normalized
}

export function getReadableObstacleComponentName(
  obstacle: CapacityObstacle,
): string | undefined {
  const metadata = (obstacle as Obstacle).circuitJsonMetadata
  return sanitizeReadableLabel(metadata?.source_component_name)
}

export function getReadableComponentName(params: {
  componentObstacles: readonly CapacityObstacle[]
  portSelectors: readonly (string | undefined)[]
}): string {
  for (const obstacle of params.componentObstacles) {
    const name = getReadableObstacleComponentName(obstacle)
    if (name) return name
  }
  for (const selector of params.portSelectors) {
    const clean = sanitizeReadableLabel(selector)
    if (clean?.includes(".")) {
      const prefix = sanitizeReadableLabel(clean.split(".")[0])
      if (prefix) return prefix
    }
  }
  return "unnamed component"
}

export function getReadablePortLabel(params: {
  point: Pick<SingleLayerConnectionPoint, "port_selector">
  sourceObstacle: CapacityObstacle
  componentName: string
}): string {
  const fromSelector = sanitizeReadableLabel(params.point.port_selector)
  if (fromSelector) return fromSelector
  const metadata = (params.sourceObstacle as Obstacle).circuitJsonMetadata
  const comp =
    sanitizeReadableLabel(metadata?.source_component_name) ??
    (params.componentName !== "unnamed component"
      ? params.componentName
      : undefined)
  const pin = sanitizeReadableLabel(metadata?.source_port_name)
  if (comp && pin) return `${comp}.${pin}`
  if (pin) return pin
  return comp ? `unnamed pin on ${comp}` : "unnamed pin"
}

export function getReadableConnectionEndpointSummary(
  points: readonly Pick<
    SingleLayerConnectionPoint,
    "port_selector" | "x" | "y"
  >[],
): string {
  const labels = points
    .map((pt) => sanitizeReadableLabel(pt.port_selector))
    .filter((label): label is string => Boolean(label))
  if (labels.length > 0) return labels.join(" -> ")
  if (points.length > 0) {
    const first = points[0]!
    return `at (${roundMm(first.x)}mm, ${roundMm(first.y)}mm)`
  }
  return "unnamed connection"
}

function roundMm(value: number): number {
  return Math.round(value * 1000) / 1000
}

export function isCircularBgaPadGrid(params: {
  pads: readonly CapacityObstacle[]
  xCoordinates: readonly number[]
  yCoordinates: readonly number[]
}): boolean {
  const { pads, xCoordinates, yCoordinates } = params
  return (
    pads.length >= 4 &&
    xCoordinates.length >= 2 &&
    yCoordinates.length >= 2 &&
    pads.every((pad) => (pad as Obstacle).shape === "circle")
  )
}

function distancePoints(a: BoardPointMm, b: BoardPointMm): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function distancePointToSegment(
  point: BoardPointMm,
  start: BoardPointMm,
  end: BoardPointMm,
): number {
  const dx = end.x - start.x
  const dy = end.y - start.y
  const lengthSq = dx * dx + dy * dy
  const rawT =
    lengthSq < GEOMETRY_TOLERANCE
      ? 0
      : ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSq
  const t = Math.max(0, Math.min(1, rawT))
  return Math.hypot(point.x - (start.x + t * dx), point.y - (start.y + t * dy))
}

function cross2D(
  origin: BoardPointMm,
  a: BoardPointMm,
  b: BoardPointMm,
): number {
  return (
    (a.x - origin.x) * (b.y - origin.y) - (a.y - origin.y) * (b.x - origin.x)
  )
}

function segmentsProperlyCross(
  a: BoardPointMm,
  b: BoardPointMm,
  c: BoardPointMm,
  d: BoardPointMm,
): boolean {
  const d1 = cross2D(c, d, a)
  const d2 = cross2D(c, d, b)
  const d3 = cross2D(a, b, c)
  const d4 = cross2D(a, b, d)
  return (
    ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) &&
    ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))
  )
}

function distanceSegmentToSegment(
  firstStart: BoardPointMm,
  firstEnd: BoardPointMm,
  secondStart: BoardPointMm,
  secondEnd: BoardPointMm,
): number {
  if (segmentsProperlyCross(firstStart, firstEnd, secondStart, secondEnd)) {
    return 0
  }
  return Math.min(
    distancePointToSegment(firstStart, secondStart, secondEnd),
    distancePointToSegment(firstEnd, secondStart, secondEnd),
    distancePointToSegment(secondStart, firstStart, firstEnd),
    distancePointToSegment(secondEnd, firstStart, firstEnd),
  )
}

/** Transforms a board-world point in mm into the obstacle's center-relative
 * rotated frame in mm (+X along obstacle width, +Y along obstacle height). */
function toObstacleLocalPoint(
  point: BoardPointMm,
  obstacle: CapacityObstacle,
): BoardPointMm {
  const ccwDegrees = (obstacle as Obstacle).ccwRotationDegrees ?? 0
  const dx = point.x - obstacle.center.x
  const dy = point.y - obstacle.center.y
  if (Math.abs(ccwDegrees) <= GEOMETRY_TOLERANCE) {
    return { x: dx, y: dy }
  }
  const radians = (-ccwDegrees * Math.PI) / 180
  return {
    x: dx * Math.cos(radians) - dy * Math.sin(radians),
    y: dx * Math.sin(radians) + dy * Math.cos(radians),
  }
}

export function distancePointToObstacleMm(
  point: BoardPointMm,
  obstacle: CapacityObstacle,
): number {
  if ((obstacle as Obstacle).shape === "circle") {
    return Math.max(
      0,
      distancePoints(point, obstacle.center) - obstacle.width / 2,
    )
  }
  const local = toObstacleLocalPoint(point, obstacle)
  const dx = Math.max(Math.abs(local.x) - obstacle.width / 2, 0)
  const dy = Math.max(Math.abs(local.y) - obstacle.height / 2, 0)
  return Math.hypot(dx, dy)
}

function distanceSegmentToObstacleMm(
  segment: DogboneWireSegment,
  obstacle: CapacityObstacle,
): number {
  if ((obstacle as Obstacle).shape === "circle") {
    return Math.max(
      0,
      distancePointToSegment(obstacle.center, segment.start, segment.end) -
        obstacle.width / 2,
    )
  }
  const localStart = toObstacleLocalPoint(segment.start, obstacle)
  const localEnd = toObstacleLocalPoint(segment.end, obstacle)
  const halfW = obstacle.width / 2
  const halfH = obstacle.height / 2
  if (
    (Math.abs(localStart.x) <= halfW + GEOMETRY_TOLERANCE &&
      Math.abs(localStart.y) <= halfH + GEOMETRY_TOLERANCE) ||
    (Math.abs(localEnd.x) <= halfW + GEOMETRY_TOLERANCE &&
      Math.abs(localEnd.y) <= halfH + GEOMETRY_TOLERANCE)
  ) {
    return 0
  }
  const corners: [BoardPointMm, BoardPointMm, BoardPointMm, BoardPointMm] = [
    { x: -halfW, y: -halfH },
    { x: halfW, y: -halfH },
    { x: halfW, y: halfH },
    { x: -halfW, y: halfH },
  ]
  let minDistance = Number.POSITIVE_INFINITY
  for (let i = 0; i < 4; i++) {
    minDistance = Math.min(
      minDistance,
      distanceSegmentToSegment(
        localStart,
        localEnd,
        corners[i]!,
        corners[(i + 1) % 4]!,
      ),
    )
  }
  return minDistance
}

function segmentsClearMm(
  first: DogboneWireSegment,
  second: DogboneWireSegment,
  clearance: number,
): boolean {
  if (first.layer !== second.layer) return true
  const required = (first.width + second.width) / 2 + clearance
  return (
    distanceSegmentToSegment(
      first.start,
      first.end,
      second.start,
      second.end,
    ) >=
    required - GEOMETRY_TOLERANCE
  )
}

/** Support half-extent in mm of `pad` projected onto unit vector `axis` in board-world XY. */
function getPadProjectedHalfExtentMm(
  pad: CapacityObstacle,
  axis: UnitVector2D,
): number {
  if ((pad as Obstacle).shape === "circle") return pad.width / 2
  const radians = (((pad as Obstacle).ccwRotationDegrees ?? 0) * Math.PI) / 180
  const ex = { x: Math.cos(radians), y: Math.sin(radians) }
  const ey = { x: -Math.sin(radians), y: Math.cos(radians) }
  return (
    (pad.width / 2) * Math.abs(axis.x * ex.x + axis.y * ex.y) +
    (pad.height / 2) * Math.abs(axis.x * ey.x + axis.y * ey.y)
  )
}

function deduplicateWirePoints(
  points: readonly BoardPointMm[],
): BoardPointMm[] {
  const result: BoardPointMm[] = []
  for (const point of points) {
    const prev = result.at(-1)
    if (!prev || distancePoints(prev, point) > EPSILON) {
      result.push({ x: point.x, y: point.y })
    }
  }
  return result
}

function buildSegmentsFromWirePoints(
  wirePoints: readonly BoardPointMm[],
  width: number,
  layer: string,
): DogboneWireSegment[] {
  const segments: DogboneWireSegment[] = []
  for (let i = 1; i < wirePoints.length; i++) {
    segments.push({
      start: wirePoints[i - 1]!,
      end: wirePoints[i]!,
      width,
      layer,
    })
  }
  return segments
}

export function pointClearsBoardBoundsMm(params: {
  point: BoardPointMm
  bounds: SimpleRouteBounds
  margin: number
}): boolean {
  const { point, bounds, margin } = params
  return (
    point.x >= bounds.minX + margin - GEOMETRY_TOLERANCE &&
    point.x <= bounds.maxX - margin + GEOMETRY_TOLERANCE &&
    point.y >= bounds.minY + margin - GEOMETRY_TOLERANCE &&
    point.y <= bounds.maxY - margin + GEOMETRY_TOLERANCE
  )
}

function validateCandidateAndRecordRejection(params: {
  wirePoints: readonly BoardPointMm[]
  sourceObstacle: CapacityObstacle
  sourceLayer: string
  componentObstacleSet: ReadonlySet<CapacityObstacle>
  targetIndex: number
  rules: DogboneClearanceRules
  rejections: CandidateRejectionStats
}): PathCandidate | null {
  const {
    wirePoints: rawWirePoints,
    sourceObstacle,
    sourceLayer,
    componentObstacleSet,
    targetIndex,
    rules,
    rejections,
  } = params
  const wirePoints = deduplicateWirePoints(rawWirePoints)
  if (wirePoints.length < 2) return null
  const via = wirePoints.at(-1)!
  const viaMargin = rules.viaDiameter / 2 + rules.boardEdgeClearance
  const traceMargin = rules.traceWidth / 2 + rules.boardEdgeClearance
  if (
    !pointClearsBoardBoundsMm({
      point: via,
      bounds: rules.bounds,
      margin: viaMargin,
    }) ||
    wirePoints.slice(1, -1).some(
      (pt) =>
        !pointClearsBoardBoundsMm({
          point: pt,
          bounds: rules.bounds,
          margin: traceMargin,
        }),
    )
  ) {
    rejections.bounds++
    return null
  }

  const segments = buildSegmentsFromWirePoints(
    wirePoints,
    rules.traceWidth,
    sourceLayer,
  )
  const requiredViaPadClearance = rules.viaDiameter / 2 + rules.viaPadClearance
  const requiredSegPadClearance = rules.traceWidth / 2 + rules.traceClearance

  for (const obstacle of rules.obstacles) {
    const ignorePourForVia =
      obstacle.isCopperPour && !obstacle.layers.includes(sourceLayer)
    if (
      !ignorePourForVia &&
      distancePointToObstacleMm(via, obstacle) <
        requiredViaPadClearance - GEOMETRY_TOLERANCE
    ) {
      if (componentObstacleSet.has(obstacle)) {
        rejections.ownComponentPads++
      } else {
        const otherName = getReadableObstacleComponentName(obstacle)
        if (otherName) rejections.otherComponentNames.add(otherName)
        else rejections.otherObstacles++
      }
      return null
    }

    if (obstacle !== sourceObstacle && obstacle.layers.includes(sourceLayer)) {
      for (const segment of segments) {
        if (
          distanceSegmentToObstacleMm(segment, obstacle) <
          requiredSegPadClearance - GEOMETRY_TOLERANCE
        ) {
          if (componentObstacleSet.has(obstacle)) {
            rejections.ownComponentPads++
          } else {
            const otherName = getReadableObstacleComponentName(obstacle)
            if (otherName) rejections.otherComponentNames.add(otherName)
            else rejections.otherObstacles++
          }
          return null
        }
      }
    }
  }

  const viaTraceClearance = Math.max(
    rules.traceClearance,
    rules.viaPadClearance,
  )
  for (const blocker of rules.blockingSegments) {
    if (blocker.connectionIndex === targetIndex) continue
    const requiredViaToBlocker =
      rules.viaDiameter / 2 + blocker.segment.width / 2 + viaTraceClearance
    if (
      distancePointToSegment(via, blocker.segment.start, blocker.segment.end) <
      requiredViaToBlocker - GEOMETRY_TOLERANCE
    ) {
      rejections.routedCopper++
      return null
    }
    if (blocker.segment.layer === sourceLayer) {
      for (const segment of segments) {
        if (!segmentsClearMm(segment, blocker.segment, rules.traceClearance)) {
          rejections.routedCopper++
          return null
        }
      }
    }
  }

  for (const blocker of rules.blockingVias) {
    if (blocker.connectionIndex === targetIndex) continue
    const requiredViaToVia = Math.max(
      (rules.viaDiameter + blocker.diameter) / 2 +
        rules.viaToViaCopperClearance,
      rules.holeDiameter + rules.holeClearance,
    )
    if (
      distancePoints(via, blocker.center) <
      requiredViaToVia - GEOMETRY_TOLERANCE
    ) {
      rejections.routedCopper++
      return null
    }
    if (blocker.spanLayers.includes(sourceLayer)) {
      const requiredBlockerViaToSeg =
        blocker.diameter / 2 + rules.traceWidth / 2 + viaTraceClearance
      for (const segment of segments) {
        if (
          distancePointToSegment(blocker.center, segment.start, segment.end) <
          requiredBlockerViaToSeg - GEOMETRY_TOLERANCE
        ) {
          rejections.routedCopper++
          return null
        }
      }
    }
  }

  return {
    targetIndex,
    via,
    wirePoints,
    segments,
    sourceLayer,
  }
}

function candidatesAreMutuallyCompatible(
  first: PathCandidate,
  second: PathCandidate,
  rules: DogboneClearanceRules,
): boolean {
  const requiredViaSeparation = Math.max(
    rules.viaDiameter + rules.viaToViaCopperClearance,
    rules.holeDiameter + rules.holeClearance,
  )
  if (
    distancePoints(first.via, second.via) <
    requiredViaSeparation - GEOMETRY_TOLERANCE
  ) {
    return false
  }
  const viaTraceClearance =
    rules.viaDiameter / 2 +
    rules.traceWidth / 2 +
    Math.max(rules.traceClearance, rules.viaPadClearance)
  for (const segB of second.segments) {
    if (
      distancePointToSegment(first.via, segB.start, segB.end) <
      viaTraceClearance - GEOMETRY_TOLERANCE
    ) {
      return false
    }
  }
  for (const segA of first.segments) {
    if (
      distancePointToSegment(second.via, segA.start, segA.end) <
      viaTraceClearance - GEOMETRY_TOLERANCE
    ) {
      return false
    }
  }
  if (first.sourceLayer === second.sourceLayer) {
    for (const segA of first.segments) {
      for (const segB of second.segments) {
        if (!segmentsClearMm(segA, segB, rules.traceClearance)) {
          return false
        }
      }
    }
  }
  return true
}

type SideKey = "right" | "left" | "top" | "bottom"

interface SideDefinition {
  key: SideKey
  normal: UnitVector2D
  tangent: UnitVector2D
}

/**
 * Generates multi-ring perimeter splay + radial dogbone candidates and matches
 * every requested connection on a non-BGA component in board-world mm (+X right, +Y up).
 */
export function solvePerimeterDogboneComponent(params: {
  componentPads: readonly CapacityObstacle[]
  targets: readonly DogboneConnectionTarget[]
  rules: DogboneClearanceRules
  maximumSearchStates?: number
}): PerimeterComponentSolveResult {
  const {
    componentPads,
    targets,
    rules,
    maximumSearchStates = 100_000,
  } = params
  const componentObstacleSet = new Set(componentPads)

  // Infer right-handed component basis aligned with pad rotation modulo 90 deg.
  // Exact 0/90/180/270 deg placements use exact board cardinal unit vectors.
  const firstRectPad = componentPads.find(
    (pad) => (pad as Obstacle).shape !== "circle",
  )
  const mod90Degrees =
    ((((firstRectPad as Obstacle | undefined)?.ccwRotationDegrees ?? 0) % 90) +
      90) %
    90
  const baseRadians =
    mod90Degrees <= 1e-6 || Math.abs(mod90Degrees - 90) <= 1e-6
      ? 0
      : (mod90Degrees * Math.PI) / 180
  const axisX: UnitVector2D =
    baseRadians === 0
      ? { x: 1, y: 0 }
      : { x: Math.cos(baseRadians), y: Math.sin(baseRadians) }
  const axisY: UnitVector2D =
    baseRadians === 0
      ? { x: 0, y: 1 }
      : { x: -Math.sin(baseRadians), y: Math.cos(baseRadians) }

  const rawCenter = {
    x:
      (Math.min(...componentPads.map((p) => p.center.x)) +
        Math.max(...componentPads.map((p) => p.center.x))) /
      2,
    y:
      (Math.min(...componentPads.map((p) => p.center.y)) +
        Math.max(...componentPads.map((p) => p.center.y))) /
      2,
  }

  const projectLocal = (pt: BoardPointMm) => ({
    lx: (pt.x - rawCenter.x) * axisX.x + (pt.y - rawCenter.y) * axisX.y,
    ly: (pt.x - rawCenter.x) * axisY.x + (pt.y - rawCenter.y) * axisY.y,
  })

  const padLocals = componentPads.map((pad) => ({
    pad,
    ...projectLocal(pad.center),
  }))
  const minLx = Math.min(...padLocals.map((p) => p.lx))
  const maxLx = Math.max(...padLocals.map((p) => p.lx))
  const minLy = Math.min(...padLocals.map((p) => p.ly))
  const maxLy = Math.max(...padLocals.map((p) => p.ly))
  const spanX = maxLx - minLx
  const spanY = maxLy - minLy

  const sideDefs: Record<SideKey, SideDefinition> = {
    right: { key: "right", normal: axisX, tangent: axisY },
    left: {
      key: "left",
      normal: { x: -axisX.x, y: -axisX.y },
      tangent: axisY,
    },
    top: { key: "top", normal: axisY, tangent: axisX },
    bottom: {
      key: "bottom",
      normal: { x: -axisY.x, y: -axisY.y },
      tangent: axisX,
    },
  }

  const sideTol = 0.08
  const padsBySide = new Map<SideKey, CapacityObstacle[]>([
    ["right", []],
    ["left", []],
    ["top", []],
    ["bottom", []],
  ])

  const isSingleHorizontalRow =
    componentPads.length >= 3 && spanX > 0.2 && spanY <= 0.15
  const isSingleVerticalRow =
    componentPads.length >= 3 && spanY > 0.2 && spanX <= 0.15

  if (isSingleHorizontalRow) {
    for (const { pad } of padLocals) {
      padsBySide.get("top")!.push(pad)
      padsBySide.get("bottom")!.push(pad)
    }
  } else if (isSingleVerticalRow) {
    for (const { pad } of padLocals) {
      padsBySide.get("right")!.push(pad)
      padsBySide.get("left")!.push(pad)
    }
  } else {
    const rightMatches = padLocals.filter(
      (p) => spanX > 0.15 && Math.abs(p.lx - maxLx) <= sideTol,
    )
    const leftMatches = padLocals.filter(
      (p) => spanX > 0.15 && Math.abs(p.lx - minLx) <= sideTol,
    )
    const topMatches = padLocals.filter(
      (p) => spanY > 0.15 && Math.abs(p.ly - maxLy) <= sideTol,
    )
    const bottomMatches = padLocals.filter(
      (p) => spanY > 0.15 && Math.abs(p.ly - minLy) <= sideTol,
    )
    const countBySide: Record<SideKey, number> = {
      right: rightMatches.length,
      left: leftMatches.length,
      top: topMatches.length,
      bottom: bottomMatches.length,
    }

    for (const entry of padLocals) {
      const candidateSides: SideKey[] = []
      if (spanX > 0.15 && Math.abs(entry.lx - maxLx) <= sideTol) {
        candidateSides.push("right")
      } else if (spanX > 0.15 && Math.abs(entry.lx - minLx) <= sideTol) {
        candidateSides.push("left")
      }
      if (spanY > 0.15 && Math.abs(entry.ly - maxLy) <= sideTol) {
        candidateSides.push("top")
      } else if (spanY > 0.15 && Math.abs(entry.ly - minLy) <= sideTol) {
        candidateSides.push("bottom")
      }
      if (candidateSides.length === 0) continue
      candidateSides.sort((firstKey, secondKey) => {
        const firstDef = sideDefs[firstKey]
        const secondDef = sideDefs[secondKey]
        const firstElongation =
          getPadProjectedHalfExtentMm(entry.pad, firstDef.normal) -
          getPadProjectedHalfExtentMm(entry.pad, firstDef.tangent)
        const secondElongation =
          getPadProjectedHalfExtentMm(entry.pad, secondDef.normal) -
          getPadProjectedHalfExtentMm(entry.pad, secondDef.tangent)
        if (Math.abs(secondElongation - firstElongation) > 1e-4) {
          return secondElongation - firstElongation
        }
        return countBySide[secondKey] - countBySide[firstKey]
      })
      padsBySide.get(candidateSides[0]!)!.push(entry.pad)
    }
  }

  const minViaSpacing =
    Math.max(
      rules.viaDiameter + rules.viaToViaCopperClearance,
      rules.holeDiameter + rules.holeClearance,
    ) + 0.02
  const viaToPassTraceCenter =
    rules.viaDiameter / 2 +
    rules.traceWidth / 2 +
    Math.max(rules.traceClearance, rules.viaPadClearance) +
    0.02

  const generateRawSideWirePaths = (
    sideKey: SideKey,
    pad: CapacityObstacle,
    source: BoardPointMm,
  ): BoardPointMm[][] => {
    const sidePads = padsBySide.get(sideKey) ?? []
    const padIndexInUnsorted = sidePads.indexOf(pad)
    if (padIndexInUnsorted < 0) return []

    const { normal, tangent } = sideDefs[sideKey]
    const toWorld = (d: number, u: number): BoardPointMm => ({
      x: rawCenter.x + normal.x * d + tangent.x * u,
      y: rawCenter.y + normal.y * d + tangent.y * u,
    })

    const sortedSidePads = [...sidePads]
      .map((sidePad) => ({
        sidePad,
        u:
          (sidePad.center.x - rawCenter.x) * tangent.x +
          (sidePad.center.y - rawCenter.y) * tangent.y,
        dOuter:
          (sidePad.center.x - rawCenter.x) * normal.x +
          (sidePad.center.y - rawCenter.y) * normal.y +
          getPadProjectedHalfExtentMm(sidePad, normal),
      }))
      .sort((a, b) => a.u - b.u)

    const sideIndex = sortedSidePads.findIndex((entry) => entry.sidePad === pad)
    if (sideIndex < 0) return []

    const padCount = sortedSidePads.length
    const sidePitch =
      padCount >= 2
        ? Math.min(
            ...sortedSidePads
              .slice(1)
              .map((entry, idx) => entry.u - sortedSidePads[idx]!.u),
          )
        : Number.POSITIVE_INFINITY
    const sideOuterEdge = Math.max(
      ...sortedSidePads.map((entry) => entry.dOuter),
    )
    const uMid = (sortedSidePads[0]!.u + sortedSidePads[padCount - 1]!.u) / 2
    const uPort =
      (source.x - rawCenter.x) * tangent.x +
      (source.y - rawCenter.y) * tangent.y

    const dBase =
      sideOuterEdge +
      Math.max(
        0.08,
        Math.SQRT2 * (rules.traceWidth / 2 + rules.traceClearance) + 0.02,
      )
    const rawPaths: BoardPointMm[][] = []

    // 1) Straight single-ring candidates when pitch already fits vias directly
    // or for single/sparse pads on a side.
    if (padCount === 1 || sidePitch >= minViaSpacing - EPSILON) {
      const dDirect0 =
        sideOuterEdge + rules.viaPadClearance + rules.viaDiameter / 2 + 0.03
      for (let extra = 0; extra < 3; extra++) {
        rawPaths.push([
          source,
          toWorld(dDirect0 + extra * (minViaSpacing * 0.6), uPort),
        ])
      }
    }

    // 2) Multi-ring staggered splay candidates (R = 2, then R = 3, plus R = 1 splay for small pin counts).
    const ringCounts = padCount <= 4 ? [1, 2, 3] : [2, 3, 1]
    for (const ringCount of ringCounts) {
      const splayStep = Math.max(
        Number.isFinite(sidePitch) ? sidePitch : 0,
        minViaSpacing / ringCount,
        ringCount >= 2 ? viaToPassTraceCenter : 0,
      )
      const uTargetForIndex = (idx: number) =>
        uMid + (idx - (padCount - 1) / 2) * splayStep
      const maxDeltaU = Math.max(
        ...sortedSidePads.map((entry, idx) =>
          Math.abs(uTargetForIndex(idx) - entry.u),
        ),
      )
      const uTarget = uTargetForIndex(sideIndex)
      const deltaU = uTarget - sortedSidePads[sideIndex]!.u
      const uVia = uPort + deltaU

      const dRing0 = Math.max(
        sideOuterEdge + rules.viaPadClearance + rules.viaDiameter / 2 + 0.04,
        dBase + maxDeltaU + rules.viaDiameter / 2 + 0.04,
      )
      const ringDepthStep = minViaSpacing + 0.04

      const ringOrder: number[] = []
      for (let offset = 0; offset < ringCount; offset++) {
        ringOrder.push((sideIndex + offset) % ringCount)
      }

      for (const extraRing of [0, 1]) {
        for (const ringIdx of ringOrder) {
          const dVia =
            dRing0 + (ringIdx + extraRing * ringCount) * ringDepthStep
          if (Math.abs(deltaU) <= EPSILON) {
            rawPaths.push([source, toWorld(dVia, uPort)])
          } else if (dVia >= dBase + Math.abs(deltaU) - EPSILON) {
            rawPaths.push([
              source,
              toWorld(dBase, uPort),
              toWorld(dBase + Math.abs(deltaU), uVia),
              toWorld(dVia, uVia),
            ])
          }
        }
      }
    }

    return rawPaths
  }

  const generateRawRadialWirePaths = (
    pad: CapacityObstacle,
    source: BoardPointMm,
    isInteriorPad: boolean,
  ): BoardPointMm[][] => {
    const diag = Math.SQRT1_2
    const localDirs: UnitVector2D[] = [
      { x: 1, y: 0 },
      { x: -1, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: -1 },
      { x: diag, y: diag },
      { x: -diag, y: diag },
      { x: -diag, y: -diag },
      { x: diag, y: -diag },
    ]
    const worldDirs: UnitVector2D[] = localDirs.map((dir) => ({
      x: axisX.x * dir.x + axisY.x * dir.y,
      y: axisX.y * dir.x + axisY.y * dir.y,
    }))

    // Sort outward directions first for perimeter/small-package pads; for
    // interior thermal pads, prefer diagonals (open QFN corner moats) then cardinals.
    const fromCenter = {
      x: source.x - rawCenter.x,
      y: source.y - rawCenter.y,
    }
    const centerNorm = Math.hypot(fromCenter.x, fromCenter.y)
    const orderedDirs = [...worldDirs].sort((a, b) => {
      if (isInteriorPad || centerNorm <= 0.1) {
        const aIsDiag = Math.abs(Math.abs(a.x) - Math.abs(a.y)) < 0.1 ? 0 : 1
        const bIsDiag = Math.abs(Math.abs(b.x) - Math.abs(b.y)) < 0.1 ? 0 : 1
        return aIsDiag - bIsDiag
      }
      const dotA = (fromCenter.x * a.x + fromCenter.y * a.y) / centerNorm
      const dotB = (fromCenter.x * b.x + fromCenter.y * b.y) / centerNorm
      return dotB - dotA
    })

    const maxSearchSpan =
      Math.max(spanX, spanY) * 0.9 + rules.viaDiameter * 4 + 2.0
    const radialStep = Math.max(0.18, rules.viaDiameter * 0.35)
    const margin = rules.viaDiameter / 2 + rules.viaPadClearance

    // Interleave radial rings across directions for interior pads so the closest
    // inner-moat site in ANY direction wins before searching outside the package.
    const ringsByDir = orderedDirs.map((dir) => {
      let low = 0
      let high = Math.hypot(pad.width, pad.height) + margin + 0.1
      for (let iter = 0; iter < 32; iter++) {
        const mid = (low + high) / 2
        const pt = { x: source.x + dir.x * mid, y: source.y + dir.y * mid }
        if (distancePointToObstacleMm(pt, pad) < margin) low = mid
        else high = mid
      }
      const minSpan = high + 0.02
      const pointsForDir: BoardPointMm[][] = []
      for (
        let dist = minSpan;
        dist <= minSpan + maxSearchSpan;
        dist += radialStep
      ) {
        pointsForDir.push([
          source,
          { x: source.x + dir.x * dist, y: source.y + dir.y * dist },
        ])
      }
      return pointsForDir
    })

    const rawPaths: BoardPointMm[][] = []
    if (isInteriorPad) {
      const maxSteps = Math.max(...ringsByDir.map((list) => list.length), 0)
      for (let stepIdx = 0; stepIdx < maxSteps; stepIdx++) {
        for (const list of ringsByDir) {
          if (list[stepIdx]) rawPaths.push(list[stepIdx]!)
        }
      }
    } else {
      // Outward first at closest distance, then expand radially.
      const maxSteps = Math.max(...ringsByDir.map((list) => list.length), 0)
      for (let stepIdx = 0; stepIdx < Math.min(3, maxSteps); stepIdx++) {
        for (const list of ringsByDir) {
          if (list[stepIdx]) rawPaths.push(list[stepIdx]!)
        }
      }
      for (let stepIdx = 3; stepIdx < maxSteps; stepIdx++) {
        for (const list of ringsByDir) {
          if (list[stepIdx]) rawPaths.push(list[stepIdx]!)
        }
      }
    }
    return rawPaths
  }

  const candidatesByTarget: Array<{
    target: DogboneConnectionTarget
    candidates: PathCandidate[]
    rejections: CandidateRejectionStats
  }> = []

  for (const target of targets) {
    const rejections: CandidateRejectionStats = {
      bounds: 0,
      ownComponentPads: 0,
      otherComponentNames: new Set(),
      otherObstacles: 0,
      routedCopper: 0,
    }
    const source: BoardPointMm = { x: target.port.x, y: target.port.y }
    const matchingSides = (
      ["right", "left", "top", "bottom"] as SideKey[]
    ).filter((sideKey) =>
      padsBySide.get(sideKey)!.includes(target.sourceObstacle),
    )
    const isInteriorPad = matchingSides.length === 0

    const rawPaths: BoardPointMm[][] = []
    for (const sideKey of matchingSides) {
      rawPaths.push(
        ...generateRawSideWirePaths(sideKey, target.sourceObstacle, source),
      )
    }
    rawPaths.push(
      ...generateRawRadialWirePaths(
        target.sourceObstacle,
        source,
        isInteriorPad,
      ),
    )

    const validCandidates: PathCandidate[] = []
    for (const rawWirePoints of rawPaths) {
      const candidate = validateCandidateAndRecordRejection({
        wirePoints: rawWirePoints,
        sourceObstacle: target.sourceObstacle,
        sourceLayer: target.sourceLayer,
        componentObstacleSet,
        targetIndex: target.targetIndex,
        rules,
        rejections,
      })
      if (!candidate) continue
      // Deduplicate nearly identical via positions (keep the higher-priority path).
      if (
        validCandidates.some(
          (existing) => distancePoints(existing.via, candidate.via) <= 0.02,
        )
      ) {
        continue
      }
      validCandidates.push(candidate)
      if (validCandidates.length >= 24) break
    }

    candidatesByTarget.push({
      target,
      candidates: validCandidates,
      rejections,
    })
  }

  const zeroCandidateTargets = candidatesByTarget
    .filter((entry) => entry.candidates.length === 0)
    .map((entry) => ({
      portLabel: entry.target.portLabel,
      rejections: entry.rejections,
    }))

  if (zeroCandidateTargets.length > 0) {
    return {
      pathsByTargetIndex: null,
      zeroCandidateTargets,
    }
  }

  // Deterministic MRV backtracking search with memoized pairwise compatibility.
  const compatibilityCache = new Map<
    PathCandidate,
    Map<PathCandidate, boolean>
  >()
  const areCompatible = (a: PathCandidate, b: PathCandidate): boolean => {
    const cached = compatibilityCache.get(a)?.get(b)
    if (cached !== undefined) return cached
    const ok = candidatesAreMutuallyCompatible(a, b, rules)
    let mapA = compatibilityCache.get(a)
    if (!mapA) {
      mapA = new Map()
      compatibilityCache.set(a, mapA)
    }
    mapA.set(b, ok)
    let mapB = compatibilityCache.get(b)
    if (!mapB) {
      mapB = new Map()
      compatibilityCache.set(b, mapB)
    }
    mapB.set(a, ok)
    return ok
  }

  const assigned = new Map<number, PathCandidate>()
  const entryByTargetIndex = new Map(
    candidatesByTarget.map((entry) => [entry.target.targetIndex, entry]),
  )
  const remaining = new Set(
    candidatesByTarget.map((entry) => entry.target.targetIndex),
  )

  let statesUsed = 0
  let conflictingPortLabel: string | undefined

  const search = (): boolean => {
    statesUsed++
    if (statesUsed > maximumSearchStates) return false
    if (remaining.size === 0) return true

    let bestTargetIndex: number | undefined
    let bestViable: PathCandidate[] = []

    for (const targetIndex of remaining) {
      const entry = entryByTargetIndex.get(targetIndex)!
      const viable = entry.candidates.filter((candidate) => {
        for (const chosen of assigned.values()) {
          if (!areCompatible(candidate, chosen)) return false
        }
        return true
      })
      if (viable.length === 0) {
        conflictingPortLabel ??= entry.target.portLabel
        return false
      }
      if (
        bestTargetIndex === undefined ||
        viable.length < bestViable.length ||
        (viable.length === bestViable.length && targetIndex < bestTargetIndex)
      ) {
        bestTargetIndex = targetIndex
        bestViable = viable
      }
    }

    const chosenTargetIndex = bestTargetIndex!
    remaining.delete(chosenTargetIndex)
    for (const candidate of bestViable) {
      assigned.set(chosenTargetIndex, candidate)
      if (search()) return true
      assigned.delete(chosenTargetIndex)
    }
    remaining.add(chosenTargetIndex)
    return false
  }

  if (!search()) {
    return {
      pathsByTargetIndex: null,
      zeroCandidateTargets: [],
      conflictingPortLabel:
        conflictingPortLabel ?? candidatesByTarget[0]?.target.portLabel,
    }
  }

  const pathsByTargetIndex = new Map<number, DogboneEscapePath>()
  for (const [targetIndex, candidate] of assigned) {
    pathsByTargetIndex.set(targetIndex, {
      via: candidate.via,
      wirePoints: candidate.wirePoints,
      segments: candidate.segments,
    })
  }

  return {
    pathsByTargetIndex,
    zeroCandidateTargets: [],
  }
}

export function diagnoseBgaZeroSiteTargets(params: {
  componentPads: readonly CapacityObstacle[]
  targets: readonly DogboneConnectionTarget[]
  xCoordinates: readonly number[]
  yCoordinates: readonly number[]
  pitchX: number
  pitchY: number
  rules: DogboneClearanceRules
}): Array<{ portLabel: string; rejections: CandidateRejectionStats }> {
  const {
    componentPads,
    targets,
    xCoordinates,
    yCoordinates,
    pitchX,
    pitchY,
    rules,
  } = params
  const componentObstacleSet = new Set(componentPads)
  const getAdjacentMidpoints = (
    coord: number,
    coords: readonly number[],
    pitch: number,
  ): number[] => {
    if (
      coords.length === 0 ||
      !Number.isFinite(pitch) ||
      pitch <= GEOMETRY_TOLERANCE
    ) {
      return []
    }
    const all = [coords[0]! - pitch / 2]
    for (let i = 1; i < coords.length; i++) {
      all.push((coords[i - 1]! + coords[i]!) / 2)
    }
    all.push(coords.at(-1)! + pitch / 2)
    const before = all.filter((c) => c < coord - GEOMETRY_TOLERANCE).at(-1)
    const after = all.find((c) => c > coord + GEOMETRY_TOLERANCE)
    return [before, after].filter((c): c is number => c !== undefined)
  }

  const zeroTargets: Array<{
    portLabel: string
    rejections: CandidateRejectionStats
  }> = []

  for (const target of targets) {
    const rejections: CandidateRejectionStats = {
      bounds: 0,
      ownComponentPads: 0,
      otherComponentNames: new Set(),
      otherObstacles: 0,
      routedCopper: 0,
    }
    const source = { x: target.port.x, y: target.port.y }
    const adjX = getAdjacentMidpoints(source.x, xCoordinates, pitchX)
    const adjY = getAdjacentMidpoints(source.y, yCoordinates, pitchY)
    const rawSites: BoardPointMm[] = [
      ...adjX.map((x) => ({ x, y: source.y })),
      ...adjY.map((y) => ({ x: source.x, y })),
      ...adjX.flatMap((x) => adjY.map((y) => ({ x, y }))),
    ]
    let validCount = 0
    for (const site of rawSites) {
      const dx = Math.abs(site.x - source.x)
      const dy = Math.abs(site.y - source.y)
      if (dx > EPSILON && dy > EPSILON && Math.abs(dx - dy) > EPSILON) continue
      const candidate = validateCandidateAndRecordRejection({
        wirePoints: [source, site],
        sourceObstacle: target.sourceObstacle,
        sourceLayer: target.sourceLayer,
        componentObstacleSet,
        targetIndex: target.targetIndex,
        rules,
        rejections,
      })
      if (candidate) validCount++
    }
    if (validCount === 0) {
      zeroTargets.push({ portLabel: target.portLabel, rejections })
    }
  }

  return zeroTargets
}

export function formatDogboneAssignmentFailureMessage(params: {
  componentName: string
  zeroCandidateTargets: ReadonlyArray<{
    portLabel: string
    rejections: CandidateRejectionStats
  }>
  conflictingPortLabel?: string
  rules: DogboneClearanceRules
}): string {
  const { componentName, zeroCandidateTargets, conflictingPortLabel, rules } =
    params
  const clearanceMm = roundMm(
    Math.max(rules.traceClearance, rules.viaPadClearance),
  )
  const viaMm = roundMm(rules.viaDiameter)
  const traceMm = roundMm(rules.traceWidth)
  const boardEdgeMm = roundMm(rules.boardEdgeClearance)

  if (zeroCandidateTargets.length > 0) {
    const maxListed = 4
    const listedPins = zeroCandidateTargets
      .slice(0, maxListed)
      .map((entry) => entry.portLabel)
    const moreCount = zeroCandidateTargets.length - listedPins.length
    const pinList =
      moreCount > 0
        ? `${listedPins.join(", ")} (+${moreCount} more)`
        : listedPins.join(", ")

    let totalBounds = 0
    let totalOwnPads = 0
    let totalRoutedCopper = 0
    let totalOtherObstacles = 0
    const otherComponents = new Set<string>()
    for (const { rejections } of zeroCandidateTargets) {
      totalBounds += rejections.bounds
      totalOwnPads += rejections.ownComponentPads
      totalRoutedCopper += rejections.routedCopper
      totalOtherObstacles += rejections.otherObstacles
      for (const comp of rejections.otherComponentNames) {
        otherComponents.add(comp)
      }
    }

    const causes: string[] = []
    if (otherComponents.size > 0) {
      causes.push(
        `nearby component pads on ${[...otherComponents].sort().join(", ")}`,
      )
    } else if (totalOtherObstacles > 0) {
      causes.push("nearby board obstacles or keepouts")
    }
    if (totalBounds > 0) {
      causes.push(`board boundary (${boardEdgeMm}mm board-edge clearance)`)
    }
    if (totalRoutedCopper > 0) {
      causes.push("existing routed copper")
    }
    if (totalOwnPads > 0 || causes.length === 0) {
      causes.push("component pad clearance")
    }

    return `No complete local dogbone assignment within clearance/search limits for ${componentName}: no legal via site for ${pinList} (blocked by ${causes.join(" and ")} with ${viaMm}mm via pad diameter, ${traceMm}mm trace width, and ${clearanceMm}mm clearance).`
  }

  const pinDetail = conflictingPortLabel
    ? ` around ${conflictingPortLabel}`
    : ""
  return `No complete local dogbone assignment within clearance/search limits for ${componentName}: pins crowd available escape space${pinDetail} (${viaMm}mm via pad diameter, ${roundMm(rules.holeDiameter)}mm via drill, ${traceMm}mm trace width, and ${clearanceMm}mm clearance).`
}
