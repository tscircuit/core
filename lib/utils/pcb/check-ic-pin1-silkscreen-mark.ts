import type {
  AnyCircuitElement,
  PcbBoard,
  PcbComponent,
  PcbPlatedHole,
  PcbSilkscreenText,
  PcbSmtPad,
  Point,
  SourceComponentBase,
  SourcePort,
} from "circuit-json"
import { getPcbTextBounds } from "lib/components/base-components/NormalComponent/utils/getPcbTextBounds"
import {
  applyToPoint,
  compose,
  flipY,
  identity,
  inverse,
  rotate,
  translate,
} from "transformation-matrix"

export type MountedFace = "top" | "bottom"

export type Pin1SilkscreenDotCandidate = {
  center: Point
  radius: number
  strokeWidth: number
  layer: MountedFace
}

export type IcPin1SilkscreenAnalysis =
  | {
      status: "not_applicable"
    }
  | {
      status: "intentionally_omitted"
    }
  | {
      status: "marked"
      face: MountedFace
      pin1Center: Point
    }
  | {
      status: "missing_mark"
      face: MountedFace
      pin1Center: Point
      candidateDot: Pin1SilkscreenDotCandidate | null
    }

type PlacedContact = {
  id: string
  center: Point
  polygon: Point[] | null
  radius: number | null
  isPin1: boolean
  isBgaA1: boolean
}

const NON_IC_REFDES_PREFIXES = new Set([
  "A",
  "ANT",
  "B",
  "BAT",
  "BT",
  "BTN",
  "BZ",
  "C",
  "CB",
  "CN",
  "CONN",
  "CONTACTS",
  "D",
  "E",
  "F",
  "FB",
  "FID",
  "FUSE",
  "H",
  "HDMI",
  "I",
  "IS",
  "J",
  "JP",
  "K",
  "KEY",
  "L",
  "LED",
  "LS",
  "M",
  "MH",
  "MOT",
  "OSC",
  "P",
  "Q",
  "R",
  "RLY",
  "RN",
  "RP",
  "RT",
  "RV",
  "S",
  "SD",
  "SIM",
  "SPK",
  "SW",
  "T",
  "TP",
  "TR",
  "USB",
  "V",
  "VP",
  "VS",
  "W",
  "X",
  "XFMR",
  "XTAL",
  "Y",
])

const PIN1_TEXT_REGEX = /^(?:1|pin\s*1|p1|a1|[•.*●○▼▲▶◀◆])$/i
const SYMMETRY_TOLERANCE_MM = 0.08
const PAD_SYMMETRY_TOLERANCE_MM = 0.15
const MIN_MASK_CLEARANCE_MM = 0.12
const MIN_ARTWORK_CLEARANCE_MM = 0.12
const MIN_BOARD_EDGE_CLEARANCE_MM = 0.2
const DEFAULT_SOLDER_MASK_MARGIN_MM = 0.05

const normalizeHint = (hint: string): string =>
  hint
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")

const isExplicitPin1Hint = (hint: string): boolean => {
  const normalized = normalizeHint(hint)
  return normalized === "1" || normalized === "pin1" || normalized === "p1"
}

const isBgaA1Hint = (hint: string): boolean => normalizeHint(hint) === "a1"

export const isEligibleIcRefDes = (
  name: string | undefined | null,
): boolean => {
  if (!name) return true
  const trimmed = name.trim()
  if (!trimmed) return true
  const upper = trimmed.toUpperCase()
  if (upper.startsWith("UNNAMED_CHIP") || upper.startsWith("UNNAMED_OPAMP")) {
    return true
  }
  if (NON_IC_REFDES_PREFIXES.has(upper)) return false
  const prefix = upper.match(/^[A-Z]+/)?.[0]
  if (!prefix) return true
  return !NON_IC_REFDES_PREFIXES.has(prefix)
}

const makeRotatedRectPolygon = (
  center: Point,
  width: number,
  height: number,
  ccwRotationDeg = 0,
): Point[] => {
  const hw = width / 2
  const hh = height / 2
  const rad = (ccwRotationDeg * Math.PI) / 180
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)
  const localCorners: Point[] = [
    { x: -hw, y: -hh },
    { x: hw, y: -hh },
    { x: hw, y: hh },
    { x: -hw, y: hh },
  ]
  return localCorners.map((corner) => ({
    x: center.x + corner.x * cos - corner.y * sin,
    y: center.y + corner.x * sin + corner.y * cos,
  }))
}

const pointToSegmentDistance = (p: Point, a: Point, b: Point): number => {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const lenSq = dx * dx + dy * dy
  if (lenSq <= 1e-12) return Math.hypot(p.x - a.x, p.y - a.y)
  const t = Math.max(
    0,
    Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq),
  )
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy))
}

const pointInPolygon = (p: Point, polygon: Point[]): boolean => {
  if (polygon.length < 3) return false
  let inside = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i]!.x
    const yi = polygon[i]!.y
    const xj = polygon[j]!.x
    const yj = polygon[j]!.y
    const intersects =
      yi > p.y !== yj > p.y && p.x < ((xj - xi) * (p.y - yi)) / (yj - yi) + xi
    if (intersects) inside = !inside
  }
  return inside
}

const minDistanceToPolygonEdges = (p: Point, polygon: Point[]): number => {
  if (polygon.length === 0) return Infinity
  if (polygon.length === 1)
    return Math.hypot(p.x - polygon[0]!.x, p.y - polygon[0]!.y)
  let minDist = Infinity
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i]!
    const b = polygon[(i + 1) % polygon.length]!
    const d = pointToSegmentDistance(p, a, b)
    if (d < minDist) minDist = d
  }
  return minDist
}

const distanceFromPointToContactBoundary = (
  p: Point,
  contact: PlacedContact,
): number => {
  if (contact.radius !== null) {
    return Math.max(
      0,
      Math.hypot(p.x - contact.center.x, p.y - contact.center.y) -
        contact.radius,
    )
  }
  if (contact.polygon && contact.polygon.length >= 3) {
    if (pointInPolygon(p, contact.polygon)) return 0
    return minDistanceToPolygonEdges(p, contact.polygon)
  }
  return Math.hypot(p.x - contact.center.x, p.y - contact.center.y)
}

const circleIntersectsPolygon = (
  center: Point,
  requiredRadius: number,
  polygon: Point[],
): boolean => {
  if (polygon.length === 0) return false
  if (polygon.length >= 3 && pointInPolygon(center, polygon)) return true
  return minDistanceToPolygonEdges(center, polygon) < requiredRadius - 1e-9
}

const circleIntersectsPolyline = (
  center: Point,
  requiredRadius: number,
  route: Point[],
): boolean => {
  if (route.length === 0) return false
  if (route.length === 1) {
    return (
      Math.hypot(center.x - route[0]!.x, center.y - route[0]!.y) <
      requiredRadius - 1e-9
    )
  }
  for (let i = 0; i < route.length - 1; i++) {
    if (
      pointToSegmentDistance(center, route[i]!, route[i + 1]!) <
      requiredRadius - 1e-9
    ) {
      return true
    }
  }
  return false
}

const sampleSegment = (a: Point, b: Point, step = 0.08): Point[] => {
  const len = Math.hypot(b.x - a.x, b.y - a.y)
  const count = Math.max(1, Math.ceil(len / step))
  const points: Point[] = []
  for (let i = 0; i <= count; i++) {
    const t = i / count
    points.push({
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
    })
  }
  return points
}

const sampleCircle = (center: Point, radius: number, count = 16): Point[] => {
  if (radius <= 1e-6) return [center]
  const points: Point[] = []
  for (let i = 0; i < count; i++) {
    const angle = (2 * Math.PI * i) / count
    points.push({
      x: center.x + radius * Math.cos(angle),
      y: center.y + radius * Math.sin(angle),
    })
  }
  return points
}

const getPadGeometry = (
  pad: PcbSmtPad,
): { center: Point; polygon: Point[] | null; radius: number | null } | null => {
  if (pad.shape === "circle") {
    return {
      center: { x: pad.x, y: pad.y },
      polygon: null,
      radius: pad.radius,
    }
  }
  if (pad.shape === "rect") {
    const center = { x: pad.x, y: pad.y }
    return {
      center,
      polygon: makeRotatedRectPolygon(center, pad.width, pad.height, 0),
      radius: null,
    }
  }
  if (pad.shape === "rotated_rect") {
    const center = { x: pad.x, y: pad.y }
    return {
      center,
      polygon: makeRotatedRectPolygon(
        center,
        pad.width,
        pad.height,
        pad.ccw_rotation ?? 0,
      ),
      radius: null,
    }
  }
  if (pad.shape === "pill") {
    const center = { x: pad.x, y: pad.y }
    return {
      center,
      polygon: makeRotatedRectPolygon(center, pad.width, pad.height, 0),
      radius: null,
    }
  }
  if (pad.shape === "rotated_pill") {
    const center = { x: pad.x, y: pad.y }
    return {
      center,
      polygon: makeRotatedRectPolygon(
        center,
        pad.width,
        pad.height,
        pad.ccw_rotation ?? 0,
      ),
      radius: null,
    }
  }
  if (pad.shape === "polygon" && pad.points.length > 0) {
    const xs = pad.points.map((p) => p.x)
    const ys = pad.points.map((p) => p.y)
    return {
      center: {
        x: (Math.min(...xs) + Math.max(...xs)) / 2,
        y: (Math.min(...ys) + Math.max(...ys)) / 2,
      },
      polygon: pad.points,
      radius: null,
    }
  }
  return null
}

const getPlatedHoleGeometry = (
  hole: PcbPlatedHole,
): { center: Point; polygon: Point[] | null; radius: number | null } | null => {
  const center = { x: hole.x, y: hole.y }
  if (hole.shape === "circle") {
    return {
      center,
      polygon: null,
      radius: hole.outer_diameter / 2,
    }
  }
  if (hole.shape === "oval" || hole.shape === "pill") {
    return {
      center,
      polygon: makeRotatedRectPolygon(
        center,
        hole.outer_width,
        hole.outer_height,
        hole.ccw_rotation ?? 0,
      ),
      radius: null,
    }
  }
  if (
    hole.shape === "circular_hole_with_rect_pad" ||
    hole.shape === "pill_hole_with_rect_pad" ||
    hole.shape === "rotated_pill_hole_with_rect_pad"
  ) {
    const rotation =
      "rect_ccw_rotation" in hole && typeof hole.rect_ccw_rotation === "number"
        ? hole.rect_ccw_rotation
        : 0
    return {
      center,
      polygon: makeRotatedRectPolygon(
        center,
        hole.rect_pad_width,
        hole.rect_pad_height,
        rotation,
      ),
      radius: null,
    }
  }
  if (hole.shape === "hole_with_polygon_pad" && hole.pad_outline?.length) {
    return {
      center,
      polygon: hole.pad_outline.map((pt) => ({
        x: hole.x + pt.x,
        y: hole.y + pt.y,
      })),
      radius: null,
    }
  }
  return null
}

const arePointsRotationallySymmetric = (
  points: Point[],
  center: Point,
  angleDeg: 90 | 180,
  tolerance = PAD_SYMMETRY_TOLERANCE_MM,
): boolean => {
  if (points.length === 0) return false
  for (const p of points) {
    const dx = p.x - center.x
    const dy = p.y - center.y
    const rotated =
      angleDeg === 180
        ? { x: center.x - dx, y: center.y - dy }
        : { x: center.x - dy, y: center.y + dx }
    const hasMatch = points.some(
      (q) => Math.hypot(rotated.x - q.x, rotated.y - q.y) <= tolerance,
    )
    if (!hasMatch) return false
  }
  return true
}

const maxRotationalAsymmetry = (
  sampledPoints: Point[],
  center: Point,
  angleDeg: 90 | 180,
): number => {
  if (sampledPoints.length === 0) return 0
  let maxMinDist = 0
  for (const p of sampledPoints) {
    const dx = p.x - center.x
    const dy = p.y - center.y
    const rotated =
      angleDeg === 180
        ? { x: center.x - dx, y: center.y - dy }
        : { x: center.x - dy, y: center.y + dx }
    let nearest = Infinity
    for (const q of sampledPoints) {
      const d = Math.hypot(rotated.x - q.x, rotated.y - q.y)
      if (d < nearest) nearest = d
    }
    if (nearest > maxMinDist) maxMinDist = nearest
  }
  return maxMinDist
}

const sampleComponentSilkscreenGeometry = (
  circuitJson: AnyCircuitElement[],
  pcbComponentId: string,
  face: MountedFace,
  excludeSilkscreenCircleId?: string | null,
): Point[] => {
  const points: Point[] = []
  for (const elm of circuitJson) {
    if (
      elm.type === "pcb_silkscreen_circle" &&
      elm.pcb_component_id === pcbComponentId &&
      elm.layer === face &&
      elm.pcb_silkscreen_circle_id !== excludeSilkscreenCircleId
    ) {
      points.push(...sampleCircle(elm.center, elm.radius))
    } else if (
      elm.type === "pcb_silkscreen_oval" &&
      elm.pcb_component_id === pcbComponentId &&
      elm.layer === face
    ) {
      const poly = makeRotatedRectPolygon(
        elm.center,
        elm.radius_x * 2,
        elm.radius_y * 2,
        elm.ccw_rotation ?? 0,
      )
      for (let i = 0; i < poly.length; i++) {
        points.push(...sampleSegment(poly[i]!, poly[(i + 1) % poly.length]!))
      }
    } else if (
      elm.type === "pcb_silkscreen_pill" &&
      elm.pcb_component_id === pcbComponentId &&
      elm.layer === face
    ) {
      const poly = makeRotatedRectPolygon(
        elm.center,
        elm.width,
        elm.height,
        elm.ccw_rotation ?? 0,
      )
      for (let i = 0; i < poly.length; i++) {
        points.push(...sampleSegment(poly[i]!, poly[(i + 1) % poly.length]!))
      }
    } else if (
      elm.type === "pcb_silkscreen_rect" &&
      elm.pcb_component_id === pcbComponentId &&
      elm.layer === face
    ) {
      const poly = makeRotatedRectPolygon(
        elm.center,
        elm.width,
        elm.height,
        elm.ccw_rotation ?? 0,
      )
      for (let i = 0; i < poly.length; i++) {
        points.push(...sampleSegment(poly[i]!, poly[(i + 1) % poly.length]!))
      }
    } else if (
      elm.type === "pcb_silkscreen_line" &&
      elm.pcb_component_id === pcbComponentId &&
      elm.layer === face
    ) {
      points.push(
        ...sampleSegment({ x: elm.x1, y: elm.y1 }, { x: elm.x2, y: elm.y2 }),
      )
    } else if (
      elm.type === "pcb_silkscreen_path" &&
      elm.pcb_component_id === pcbComponentId &&
      elm.layer === face
    ) {
      if (elm.route.length === 1) {
        points.push(elm.route[0]!)
      } else {
        for (let i = 0; i < elm.route.length - 1; i++) {
          points.push(...sampleSegment(elm.route[i]!, elm.route[i + 1]!))
        }
      }
    } else if (
      elm.type === "pcb_silkscreen_graphic" &&
      elm.pcb_component_id === pcbComponentId &&
      elm.layer === face
    ) {
      const ring = elm.brep_shape?.outer_ring?.vertices ?? []
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i]!
        const b = ring[(i + 1) % ring.length]!
        points.push(...sampleSegment({ x: a.x, y: a.y }, { x: b.x, y: b.y }))
      }
    }
  }
  return points
}

const hasStandaloneSilkscreenMarkNearPin1 = ({
  circuitJson,
  pcbComponent,
  face,
  pin1Contact,
  packageCenter,
  componentName,
}: {
  circuitJson: AnyCircuitElement[]
  pcbComponent: PcbComponent
  face: MountedFace
  pin1Contact: PlacedContact
  packageCenter: Point
  componentName?: string
}): boolean => {
  const oppositePin1: Point = {
    x: 2 * packageCenter.x - pin1Contact.center.x,
    y: 2 * packageCenter.y - pin1Contact.center.y,
  }

  const otherSameFaceComponentPads: Point[] = []
  for (const elm of circuitJson) {
    if (
      elm.type === "pcb_smtpad" &&
      elm.layer === face &&
      elm.pcb_component_id &&
      elm.pcb_component_id !== pcbComponent.pcb_component_id
    ) {
      const geom = getPadGeometry(elm)
      if (geom) otherSameFaceComponentPads.push(geom.center)
    } else if (
      elm.type === "pcb_plated_hole" &&
      elm.layers.includes(face) &&
      elm.pcb_component_id &&
      elm.pcb_component_id !== pcbComponent.pcb_component_id
    ) {
      otherSameFaceComponentPads.push({ x: elm.x, y: elm.y })
    }
  }

  const isPointDedicatedToPin1 = (pt: Point, maxBoundaryGap = 1.5): boolean => {
    const gapToPin1 = distanceFromPointToContactBoundary(pt, pin1Contact)
    if (gapToPin1 > maxBoundaryGap) return false
    const distToPin1 = Math.hypot(
      pt.x - pin1Contact.center.x,
      pt.y - pin1Contact.center.y,
    )
    const distToOpposite = Math.hypot(
      pt.x - oppositePin1.x,
      pt.y - oppositePin1.y,
    )
    if (distToPin1 + 0.1 >= distToOpposite) return false
    for (const otherPad of otherSameFaceComponentPads) {
      if (
        Math.hypot(pt.x - otherPad.x, pt.y - otherPad.y) <
        distToPin1 - 0.05
      ) {
        return false
      }
    }
    return true
  }

  for (const elm of circuitJson) {
    if ("pcb_component_id" in elm && elm.pcb_component_id) continue
    if (!("layer" in elm) || elm.layer !== face) continue

    if (elm.type === "pcb_silkscreen_circle" && elm.radius <= 0.8) {
      if (isPointDedicatedToPin1(elm.center, 1.5 + elm.radius)) return true
    } else if (
      elm.type === "pcb_silkscreen_oval" &&
      Math.max(elm.radius_x * 2, elm.radius_y * 2) <= 1.6
    ) {
      if (isPointDedicatedToPin1(elm.center)) return true
    } else if (
      (elm.type === "pcb_silkscreen_pill" ||
        elm.type === "pcb_silkscreen_rect") &&
      Math.max(elm.width, elm.height) <= 1.6
    ) {
      if (isPointDedicatedToPin1(elm.center)) return true
    } else if (elm.type === "pcb_silkscreen_path" && elm.route.length >= 2) {
      const xs = elm.route.map((p) => p.x)
      const ys = elm.route.map((p) => p.y)
      const span = Math.max(
        Math.max(...xs) - Math.min(...xs),
        Math.max(...ys) - Math.min(...ys),
      )
      if (span <= 1.6) {
        const centroid = {
          x: (Math.min(...xs) + Math.max(...xs)) / 2,
          y: (Math.min(...ys) + Math.max(...ys)) / 2,
        }
        if (isPointDedicatedToPin1(centroid)) return true
      }
    } else if (elm.type === "pcb_silkscreen_text") {
      const trimmed = elm.text.trim()
      if (
        trimmed !== componentName &&
        PIN1_TEXT_REGEX.test(trimmed) &&
        isPointDedicatedToPin1(elm.anchor_position)
      ) {
        return true
      }
    }
  }

  return false
}

const getSilkscreenTextPolygon = (text: PcbSilkscreenText): Point[] => {
  const bounds = getPcbTextBounds(text)
  const center = {
    x: bounds.x + bounds.width / 2,
    y: bounds.y + bounds.height / 2,
  }
  return makeRotatedRectPolygon(
    center,
    Math.max(bounds.width, 0.1),
    Math.max(bounds.height, 0.1),
    text.ccw_rotation ?? 0,
  )
}

const findEnclosingBoard = (
  circuitJson: AnyCircuitElement[],
  pcbComponent: PcbComponent,
): PcbBoard | null => {
  const boards = circuitJson.filter(
    (elm): elm is PcbBoard => elm.type === "pcb_board",
  )
  if (boards.length === 0) return null
  if (pcbComponent.positioned_relative_to_pcb_board_id) {
    const linked = boards.find(
      (b) =>
        b.pcb_board_id === pcbComponent.positioned_relative_to_pcb_board_id,
    )
    if (linked) return linked
  }
  if (pcbComponent.subcircuit_id) {
    const sameSubcircuit = boards.find(
      (b) => b.subcircuit_id === pcbComponent.subcircuit_id,
    )
    if (sameSubcircuit) return sameSubcircuit
  }
  for (const board of boards) {
    if (board.outline && board.outline.length >= 3) {
      if (pointInPolygon(pcbComponent.center, board.outline)) return board
    } else if (
      typeof board.width === "number" &&
      typeof board.height === "number"
    ) {
      if (
        Math.abs(pcbComponent.center.x - board.center.x) <= board.width / 2 &&
        Math.abs(pcbComponent.center.y - board.center.y) <= board.height / 2
      ) {
        return board
      }
    }
  }
  return boards[0] ?? null
}

const isCircleStrictlyInsideBoard = (
  center: Point,
  inkRadius: number,
  board: PcbBoard,
): boolean => {
  const requiredEdgeMargin = inkRadius + MIN_BOARD_EDGE_CLEARANCE_MM
  if (board.outline && board.outline.length >= 3) {
    if (!pointInPolygon(center, board.outline)) return false
    return (
      minDistanceToPolygonEdges(center, board.outline) >=
      requiredEdgeMargin - 1e-9
    )
  }
  if (typeof board.width === "number" && typeof board.height === "number") {
    return (
      Math.abs(center.x - board.center.x) <=
        board.width / 2 - requiredEdgeMargin + 1e-9 &&
      Math.abs(center.y - board.center.y) <=
        board.height / 2 - requiredEdgeMargin + 1e-9
    )
  }
  return true
}

const doesDotClearAllObstacles = ({
  center,
  inkRadius,
  face,
  pcbComponent,
  pin1Contact,
  otherComponentContacts,
  packageCenter,
  board,
  circuitJson,
  excludeSilkscreenCircleId,
}: {
  center: Point
  inkRadius: number
  face: MountedFace
  pcbComponent: PcbComponent
  pin1Contact: PlacedContact
  otherComponentContacts: PlacedContact[]
  packageCenter: Point
  board: PcbBoard | null
  circuitJson: AnyCircuitElement[]
  excludeSilkscreenCircleId?: string | null
}): boolean => {
  // 1. Must lie inside board outline with board-edge clearance.
  if (board && !isCircleStrictlyInsideBoard(center, inkRadius, board)) {
    return false
  }

  // 2. Must clearly mark pin 1 rather than an adjacent pin or opposite side.
  const pin1Gap = distanceFromPointToContactBoundary(center, pin1Contact)
  if (pin1Gap > 0.95 + inkRadius) return false

  for (const otherContact of otherComponentContacts) {
    // Skip central exposed thermal slug for relative-closeness comparison
    // (still checked below as a solder-mask opening obstacle!).
    const isCentralSlug =
      Math.hypot(
        otherContact.center.x - packageCenter.x,
        otherContact.center.y - packageCenter.y,
      ) <= 0.2
    if (isCentralSlug) continue
    const otherGap = distanceFromPointToContactBoundary(center, otherContact)
    if (pin1Gap + 0.1 >= otherGap) return false
  }

  // 3. Must clear all mask openings, drills, cutouts, neighboring silkscreen, and other components.
  for (const elm of circuitJson) {
    if (elm.type === "pcb_smtpad" && elm.layer === face) {
      if (elm.is_covered_with_solder_mask) continue
      const maskExpansion = Math.max(
        0,
        elm.soldermask_margin ?? DEFAULT_SOLDER_MASK_MARGIN_MM,
      )
      const required = inkRadius + maskExpansion + MIN_MASK_CLEARANCE_MM
      const geom = getPadGeometry(elm)
      if (!geom) continue
      if (geom.radius !== null) {
        if (
          Math.hypot(center.x - geom.center.x, center.y - geom.center.y) <
          geom.radius + required - 1e-9
        ) {
          return false
        }
      } else if (
        geom.polygon &&
        circleIntersectsPolygon(center, required, geom.polygon)
      ) {
        return false
      }
    } else if (elm.type === "pcb_soldermask_opening" && elm.layer === face) {
      const required = inkRadius + MIN_MASK_CLEARANCE_MM
      if (elm.shape === "circle") {
        if (
          Math.hypot(center.x - elm.x, center.y - elm.y) <
          elm.radius + required - 1e-9
        ) {
          return false
        }
      } else if (elm.shape === "rect") {
        const poly = makeRotatedRectPolygon(
          { x: elm.x, y: elm.y },
          elm.width,
          elm.height,
          0,
        )
        if (circleIntersectsPolygon(center, required, poly)) return false
      } else if (elm.shape === "rotated_rect") {
        const poly = makeRotatedRectPolygon(
          { x: elm.x, y: elm.y },
          elm.width,
          elm.height,
          elm.ccw_rotation ?? 0,
        )
        if (circleIntersectsPolygon(center, required, poly)) return false
      } else if (elm.shape === "polygon" && elm.points.length > 0) {
        if (circleIntersectsPolygon(center, required, elm.points)) return false
      }
    } else if (elm.type === "pcb_plated_hole" && elm.layers.includes(face)) {
      const maskExpansion = Math.max(
        0,
        elm.soldermask_margin ?? DEFAULT_SOLDER_MASK_MARGIN_MM,
      )
      const required = inkRadius + maskExpansion + MIN_MASK_CLEARANCE_MM
      const geom = getPlatedHoleGeometry(elm)
      if (!geom) continue
      if (geom.radius !== null) {
        if (
          Math.hypot(center.x - geom.center.x, center.y - geom.center.y) <
          geom.radius + required - 1e-9
        ) {
          return false
        }
      } else if (
        geom.polygon &&
        circleIntersectsPolygon(center, required, geom.polygon)
      ) {
        return false
      }
    } else if (elm.type === "pcb_via" && elm.layers.includes(face)) {
      const isTented =
        face === "top"
          ? elm.tented_on_top === true
          : elm.tented_on_bottom === true
      if (isTented) continue
      const required =
        inkRadius + elm.outer_diameter / 2 + MIN_MASK_CLEARANCE_MM
      if (Math.hypot(center.x - elm.x, center.y - elm.y) < required - 1e-9) {
        return false
      }
    } else if (elm.type === "pcb_hole") {
      const required = inkRadius + MIN_MASK_CLEARANCE_MM
      if (elm.hole_shape === "circle") {
        if (
          Math.hypot(center.x - elm.x, center.y - elm.y) <
          elm.hole_diameter / 2 + required - 1e-9
        ) {
          return false
        }
      } else if (
        "hole_width" in elm &&
        typeof elm.hole_width === "number" &&
        typeof elm.hole_height === "number"
      ) {
        const rot =
          "ccw_rotation" in elm && typeof elm.ccw_rotation === "number"
            ? elm.ccw_rotation
            : 0
        const poly = makeRotatedRectPolygon(
          { x: elm.x, y: elm.y },
          elm.hole_width,
          elm.hole_height,
          rot,
        )
        if (circleIntersectsPolygon(center, required, poly)) return false
      }
    } else if (elm.type === "pcb_cutout") {
      const required = inkRadius + MIN_MASK_CLEARANCE_MM
      if (elm.shape === "circle") {
        if (
          Math.hypot(center.x - elm.center.x, center.y - elm.center.y) <
          elm.radius + required - 1e-9
        ) {
          return false
        }
      } else if (elm.shape === "rect") {
        const poly = makeRotatedRectPolygon(
          elm.center,
          elm.width,
          elm.height,
          elm.rotation ?? 0,
        )
        if (circleIntersectsPolygon(center, required, poly)) return false
      } else if (elm.shape === "polygon" && elm.points.length > 0) {
        if (circleIntersectsPolygon(center, required, elm.points)) return false
      }
    } else if (
      elm.type === "pcb_silkscreen_circle" &&
      elm.layer === face &&
      elm.pcb_silkscreen_circle_id !== excludeSilkscreenCircleId
    ) {
      const otherInk = elm.radius + (elm.stroke_width ?? 0.1) / 2
      if (
        Math.hypot(center.x - elm.center.x, center.y - elm.center.y) <
        inkRadius + otherInk + MIN_ARTWORK_CLEARANCE_MM - 1e-9
      ) {
        return false
      }
    } else if (elm.type === "pcb_silkscreen_oval" && elm.layer === face) {
      const poly = makeRotatedRectPolygon(
        elm.center,
        elm.radius_x * 2,
        elm.radius_y * 2,
        elm.ccw_rotation ?? 0,
      )
      if (
        circleIntersectsPolygon(
          center,
          inkRadius + MIN_ARTWORK_CLEARANCE_MM,
          poly,
        )
      ) {
        return false
      }
    } else if (elm.type === "pcb_silkscreen_pill" && elm.layer === face) {
      const poly = makeRotatedRectPolygon(
        elm.center,
        elm.width,
        elm.height,
        elm.ccw_rotation ?? 0,
      )
      if (
        circleIntersectsPolygon(
          center,
          inkRadius + MIN_ARTWORK_CLEARANCE_MM,
          poly,
        )
      ) {
        return false
      }
    } else if (elm.type === "pcb_silkscreen_rect" && elm.layer === face) {
      const strokeHalf = (elm.stroke_width ?? 0.1) / 2
      const poly = makeRotatedRectPolygon(
        elm.center,
        elm.width,
        elm.height,
        elm.ccw_rotation ?? 0,
      )
      if (elm.is_filled) {
        if (
          circleIntersectsPolygon(
            center,
            inkRadius + strokeHalf + MIN_ARTWORK_CLEARANCE_MM,
            poly,
          )
        ) {
          return false
        }
      } else {
        const closed = [...poly, poly[0]!]
        if (
          circleIntersectsPolyline(
            center,
            inkRadius + strokeHalf + MIN_ARTWORK_CLEARANCE_MM,
            closed,
          )
        ) {
          return false
        }
      }
    } else if (elm.type === "pcb_silkscreen_line" && elm.layer === face) {
      const strokeHalf = (elm.stroke_width ?? 0.1) / 2
      if (
        circleIntersectsPolyline(
          center,
          inkRadius + strokeHalf + MIN_ARTWORK_CLEARANCE_MM,
          [
            { x: elm.x1, y: elm.y1 },
            { x: elm.x2, y: elm.y2 },
          ],
        )
      ) {
        return false
      }
    } else if (elm.type === "pcb_silkscreen_path" && elm.layer === face) {
      const strokeHalf = (elm.stroke_width ?? 0.1) / 2
      if (
        circleIntersectsPolyline(
          center,
          inkRadius + strokeHalf + MIN_ARTWORK_CLEARANCE_MM,
          elm.route,
        )
      ) {
        return false
      }
    } else if (elm.type === "pcb_silkscreen_text" && elm.layer === face) {
      const poly = getSilkscreenTextPolygon(elm)
      if (
        circleIntersectsPolygon(
          center,
          inkRadius + MIN_ARTWORK_CLEARANCE_MM,
          poly,
        )
      ) {
        return false
      }
    } else if (
      elm.type === "pcb_courtyard_rect" &&
      elm.layer === face &&
      elm.pcb_component_id &&
      elm.pcb_component_id !== pcbComponent.pcb_component_id
    ) {
      const poly = makeRotatedRectPolygon(
        elm.center,
        elm.width,
        elm.height,
        elm.ccw_rotation ?? 0,
      )
      if (
        circleIntersectsPolygon(
          center,
          inkRadius + MIN_ARTWORK_CLEARANCE_MM,
          poly,
        )
      ) {
        return false
      }
    } else if (
      elm.type === "pcb_courtyard_circle" &&
      elm.layer === face &&
      elm.pcb_component_id &&
      elm.pcb_component_id !== pcbComponent.pcb_component_id
    ) {
      if (
        Math.hypot(center.x - elm.center.x, center.y - elm.center.y) <
        elm.radius + inkRadius + MIN_ARTWORK_CLEARANCE_MM - 1e-9
      ) {
        return false
      }
    } else if (
      elm.type === "pcb_courtyard_outline" &&
      elm.layer === face &&
      elm.pcb_component_id &&
      elm.pcb_component_id !== pcbComponent.pcb_component_id &&
      elm.outline.length >= 3
    ) {
      if (
        circleIntersectsPolygon(
          center,
          inkRadius + MIN_ARTWORK_CLEARANCE_MM,
          elm.outline,
        )
      ) {
        return false
      }
    } else if (
      elm.type === "pcb_component" &&
      elm.pcb_component_id !== pcbComponent.pcb_component_id &&
      elm.layer === face &&
      !elm.do_not_place &&
      elm.width > 0 &&
      elm.height > 0
    ) {
      const poly = makeRotatedRectPolygon(
        elm.center,
        elm.width,
        elm.height,
        elm.rotation ?? 0,
      )
      if (
        circleIntersectsPolygon(
          center,
          inkRadius + MIN_ARTWORK_CLEARANCE_MM,
          poly,
        )
      ) {
        return false
      }
    }
  }

  return true
}

const buildLocalCandidateDirections = (
  localPin1: Point,
  localPackageCenter: Point,
): Point[] => {
  const dx = localPin1.x - localPackageCenter.x
  const dy = localPin1.y - localPackageCenter.y
  const rawDirections: Point[] = []

  if (Math.abs(dx) >= Math.abs(dy)) {
    const sx = dx >= 0 ? 1 : -1
    const sy = Math.abs(dy) > 1e-4 ? (dy >= 0 ? 1 : -1) : 1
    rawDirections.push({ x: sx, y: 0 })
    rawDirections.push({ x: dx, y: dy })
    rawDirections.push({ x: 0, y: sy })
    rawDirections.push({ x: sx, y: 0.45 * sy })
    rawDirections.push({ x: 0.45 * sx, y: sy })
    rawDirections.push({ x: sx, y: -0.45 * sy })
  } else {
    const sy = dy >= 0 ? 1 : -1
    const sx = Math.abs(dx) > 1e-4 ? (dx >= 0 ? 1 : -1) : -1
    rawDirections.push({ x: 0, y: sy })
    rawDirections.push({ x: dx, y: dy })
    rawDirections.push({ x: sx, y: 0 })
    rawDirections.push({ x: 0.45 * sx, y: sy })
    rawDirections.push({ x: sx, y: 0.45 * sy })
    rawDirections.push({ x: -0.45 * sx, y: sy })
  }

  const baseAngle = Math.atan2(dy, dx)
  for (const deltaDeg of [-30, 30, -60, 60, -90, 90, -120, 120]) {
    const a = baseAngle + (deltaDeg * Math.PI) / 180
    rawDirections.push({ x: Math.cos(a), y: Math.sin(a) })
  }

  const normalized: Point[] = []
  for (const dir of rawDirections) {
    const len = Math.hypot(dir.x, dir.y)
    if (len <= 1e-6) continue
    const unit = { x: dir.x / len, y: dir.y / len }
    if (
      !normalized.some(
        (existing) =>
          Math.hypot(existing.x - unit.x, existing.y - unit.y) < 0.08,
      )
    ) {
      normalized.push(unit)
    }
  }
  return normalized
}

const findClearPin1SilkscreenDot = ({
  circuitJson,
  pcbComponent,
  face,
  pin1Contact,
  allContacts,
  packageCenter,
  excludeSilkscreenCircleId,
}: {
  circuitJson: AnyCircuitElement[]
  pcbComponent: PcbComponent
  face: MountedFace
  pin1Contact: PlacedContact
  allContacts: PlacedContact[]
  packageCenter: Point
  excludeSilkscreenCircleId?: string | null
}): Pin1SilkscreenDotCandidate | null => {
  // Paired with PrimitiveComponent._computePcbGlobalTransformBeforeLayout:
  // footprintToBoard = translate(origin) * rotate(rotation) * (bottom ? flipY : identity).
  const origin = pcbComponent.footprint_origin ?? pcbComponent.center
  const footprintToBoard = compose(
    translate(origin.x, origin.y),
    rotate(((pcbComponent.rotation ?? 0) * Math.PI) / 180),
    face === "bottom" ? flipY() : identity(),
  )
  const boardToFootprint = inverse(footprintToBoard)

  const localPin1 = applyToPoint(boardToFootprint, pin1Contact.center)
  const localPackageCenter = applyToPoint(boardToFootprint, packageCenter)
  const localPin1Poly = pin1Contact.polygon
    ? pin1Contact.polygon.map((pt) => applyToPoint(boardToFootprint, pt))
    : null
  const localPin1HalfX = localPin1Poly
    ? (Math.max(...localPin1Poly.map((p) => p.x)) -
        Math.min(...localPin1Poly.map((p) => p.x))) /
      2
    : (pin1Contact.radius ?? 0.25)
  const localPin1HalfY = localPin1Poly
    ? (Math.max(...localPin1Poly.map((p) => p.y)) -
        Math.min(...localPin1Poly.map((p) => p.y))) /
      2
    : (pin1Contact.radius ?? 0.25)

  const directions = buildLocalCandidateDirections(
    localPin1,
    localPackageCenter,
  )
  const otherComponentContacts = allContacts.filter((c) => c !== pin1Contact)
  const board = findEnclosingBoard(circuitJson, pcbComponent)
  const strokeWidth = 0.05

  for (const radius of [0.2, 0.15]) {
    const inkRadius = radius + strokeWidth / 2
    for (const gap of [0.16, 0.24, 0.34, 0.46, 0.6, 0.75]) {
      for (const dir of directions) {
        // Ray-box support distance along `dir` from localPin1 center to pad boundary
        const padExtentAlongDir =
          pin1Contact.radius !== null
            ? pin1Contact.radius
            : Math.min(
                Math.abs(dir.x) > 1e-6
                  ? localPin1HalfX / Math.abs(dir.x)
                  : Infinity,
                Math.abs(dir.y) > 1e-6
                  ? localPin1HalfY / Math.abs(dir.y)
                  : Infinity,
              )
        const stepDistance =
          padExtentAlongDir + DEFAULT_SOLDER_MASK_MARGIN_MM + inkRadius + gap
        const localCandidate = {
          x: localPin1.x + dir.x * stepDistance,
          y: localPin1.y + dir.y * stepDistance,
        }
        const worldRaw = applyToPoint(footprintToBoard, localCandidate)
        const worldCandidate: Point = {
          x: Number(worldRaw.x.toFixed(3)),
          y: Number(worldRaw.y.toFixed(3)),
        }

        if (
          doesDotClearAllObstacles({
            center: worldCandidate,
            inkRadius,
            face,
            pcbComponent,
            pin1Contact,
            otherComponentContacts,
            packageCenter,
            board,
            circuitJson,
            excludeSilkscreenCircleId,
          })
        ) {
          return {
            center: worldCandidate,
            radius,
            strokeWidth,
            layer: face,
          }
        }
      }
    }
  }

  return null
}

export function analyzeIcPin1SilkscreenMark({
  circuitJson,
  pcbComponent,
  sourceComponent,
  hasExplicitSilkscreenMarkOnFace,
  isIntentionallyOmitted,
  excludeSilkscreenCircleId,
}: {
  circuitJson: AnyCircuitElement[]
  pcbComponent: PcbComponent
  sourceComponent: SourceComponentBase
  hasExplicitSilkscreenMarkOnFace: boolean
  isIntentionallyOmitted: boolean
  excludeSilkscreenCircleId?: string | null
}): IcPin1SilkscreenAnalysis {
  if (pcbComponent.do_not_place) return { status: "not_applicable" }
  if (
    sourceComponent.ftype !== "simple_chip" &&
    sourceComponent.ftype !== "simple_op_amp"
  ) {
    return { status: "not_applicable" }
  }
  if (!isEligibleIcRefDes(sourceComponent.name)) {
    return { status: "not_applicable" }
  }
  if (pcbComponent.layer !== "top" && pcbComponent.layer !== "bottom") {
    return { status: "not_applicable" }
  }
  const face: MountedFace = pcbComponent.layer

  if (isIntentionallyOmitted) {
    return { status: "intentionally_omitted" }
  }

  const sourcePortsById = new Map<string, SourcePort>()
  const pcbPortsById = new Map<string, { source_port_id?: string }>()
  for (const elm of circuitJson) {
    if (
      elm.type === "source_port" &&
      elm.source_component_id === sourceComponent.source_component_id
    ) {
      sourcePortsById.set(elm.source_port_id, elm)
    } else if (
      elm.type === "pcb_port" &&
      elm.pcb_component_id === pcbComponent.pcb_component_id
    ) {
      pcbPortsById.set(elm.pcb_port_id, { source_port_id: elm.source_port_id })
    }
  }

  const classifyPin1FromHintsAndPort = (
    portHints: string[] | undefined,
    pcbPortId: string | undefined,
  ): { isPin1: boolean; isBgaA1: boolean } => {
    const hints = [...(portHints ?? [])]
    if (pcbPortId) {
      const pcbPort = pcbPortsById.get(pcbPortId)
      const sourcePort = pcbPort?.source_port_id
        ? sourcePortsById.get(pcbPort.source_port_id)
        : undefined
      if (sourcePort) {
        if (sourcePort.pin_number === 1) {
          return { isPin1: true, isBgaA1: false }
        }
        hints.push(sourcePort.name, ...(sourcePort.port_hints ?? []))
      }
    }
    const isPin1 = hints.some(isExplicitPin1Hint)
    const isBgaA1 = hints.some(isBgaA1Hint)
    return { isPin1, isBgaA1 }
  }

  const contacts: PlacedContact[] = []
  for (const elm of circuitJson) {
    if (
      elm.type === "pcb_smtpad" &&
      elm.pcb_component_id === pcbComponent.pcb_component_id &&
      elm.layer === face
    ) {
      const geom = getPadGeometry(elm)
      if (!geom) continue
      const { isPin1, isBgaA1 } = classifyPin1FromHintsAndPort(
        elm.port_hints,
        elm.pcb_port_id,
      )
      contacts.push({
        id: elm.pcb_smtpad_id,
        center: geom.center,
        polygon: geom.polygon,
        radius: geom.radius,
        isPin1,
        isBgaA1,
      })
    } else if (
      elm.type === "pcb_plated_hole" &&
      elm.pcb_component_id === pcbComponent.pcb_component_id &&
      elm.layers.includes(face)
    ) {
      const geom = getPlatedHoleGeometry(elm)
      if (!geom) continue
      const { isPin1, isBgaA1 } = classifyPin1FromHintsAndPort(
        elm.port_hints,
        elm.pcb_port_id,
      )
      contacts.push({
        id: elm.pcb_plated_hole_id,
        center: geom.center,
        polygon: geom.polygon,
        radius: geom.radius,
        isPin1,
        isBgaA1,
      })
    }
  }

  if (contacts.length < 3) return { status: "not_applicable" }

  const xs = contacts.map((c) => c.center.x)
  const ys = contacts.map((c) => c.center.y)
  const packageCenter: Point = {
    x: (Math.min(...xs) + Math.max(...xs)) / 2,
    y: (Math.min(...ys) + Math.max(...ys)) / 2,
  }

  // Three-pin asymmetric packages (such as SOT-23-3) cannot be mounted 180° reversed
  // onto their lands; only include 3-pin footprints when their lands are 180°-symmetric.
  if (
    contacts.length === 3 &&
    !arePointsRotationallySymmetric(
      contacts.map((c) => c.center),
      packageCenter,
      180,
    )
  ) {
    return { status: "not_applicable" }
  }

  const pin1Candidates = contacts.filter((c) => c.isPin1)
  const resolvedPin1Candidates =
    pin1Candidates.length > 0
      ? pin1Candidates
      : contacts.filter((c) => c.isBgaA1)

  if (resolvedPin1Candidates.length === 0) {
    return { status: "not_applicable" }
  }

  // Prefer peripheral pin-1 contact over any concentric pad if multiple contacts share pin 1.
  const pin1Contact = [...resolvedPin1Candidates].sort(
    (a, b) =>
      Math.hypot(b.center.x - packageCenter.x, b.center.y - packageCenter.y) -
      Math.hypot(a.center.x - packageCenter.x, a.center.y - packageCenter.y),
  )[0]!

  if (
    Math.hypot(
      pin1Contact.center.x - packageCenter.x,
      pin1Contact.center.y - packageCenter.y,
    ) <= 0.05
  ) {
    return { status: "not_applicable" }
  }

  if (hasExplicitSilkscreenMarkOnFace) {
    return {
      status: "marked",
      face,
      pin1Center: pin1Contact.center,
    }
  }

  // Component-owned pin-1 text marker on the mounted face (e.g. "1" or "•").
  const oppositePin1: Point = {
    x: 2 * packageCenter.x - pin1Contact.center.x,
    y: 2 * packageCenter.y - pin1Contact.center.y,
  }
  const hasComponentPin1Text = circuitJson.some(
    (elm) =>
      elm.type === "pcb_silkscreen_text" &&
      elm.pcb_component_id === pcbComponent.pcb_component_id &&
      elm.layer === face &&
      elm.text.trim() !== sourceComponent.name &&
      PIN1_TEXT_REGEX.test(elm.text.trim()) &&
      Math.hypot(
        elm.anchor_position.x - pin1Contact.center.x,
        elm.anchor_position.y - pin1Contact.center.y,
      ) +
        0.05 <
        Math.hypot(
          elm.anchor_position.x - oppositePin1.x,
          elm.anchor_position.y - oppositePin1.y,
        ),
  )
  if (hasComponentPin1Text) {
    return {
      status: "marked",
      face,
      pin1Center: pin1Contact.center,
    }
  }

  // Component-owned non-text silkscreen geometry breaking 180° (and 90°, for 4-way symmetric lands) symmetry.
  const sampledSilkscreen = sampleComponentSilkscreenGeometry(
    circuitJson,
    pcbComponent.pcb_component_id,
    face,
    excludeSilkscreenCircleId,
  )
  if (sampledSilkscreen.length > 0) {
    const asym180 = maxRotationalAsymmetry(
      sampledSilkscreen,
      packageCenter,
      180,
    )
    const lands90Symmetric = arePointsRotationallySymmetric(
      contacts.map((c) => c.center),
      packageCenter,
      90,
    )
    const asym90 = lands90Symmetric
      ? maxRotationalAsymmetry(sampledSilkscreen, packageCenter, 90)
      : Infinity
    if (asym180 >= SYMMETRY_TOLERANCE_MM && asym90 >= SYMMETRY_TOLERANCE_MM) {
      return {
        status: "marked",
        face,
        pin1Center: pin1Contact.center,
      }
    }
  }

  // Board-level standalone silkscreen dot / marker near pin 1 on the mounted face.
  if (
    hasStandaloneSilkscreenMarkNearPin1({
      circuitJson,
      pcbComponent,
      face,
      pin1Contact,
      packageCenter,
      componentName: sourceComponent.name,
    })
  ) {
    return {
      status: "marked",
      face,
      pin1Center: pin1Contact.center,
    }
  }

  const candidateDot = findClearPin1SilkscreenDot({
    circuitJson,
    pcbComponent,
    face,
    pin1Contact,
    allContacts: contacts,
    packageCenter,
    excludeSilkscreenCircleId,
  })

  return {
    status: "missing_mark",
    face,
    pin1Center: pin1Contact.center,
    candidateDot,
  }
}
