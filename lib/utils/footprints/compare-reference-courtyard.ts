import {
  analyzePcbPin1Location,
  circlePolygon,
  getPcbElementBounds,
  roundedRectangle,
  transformPCBElements,
} from "@tscircuit/circuit-json-util"
import {
  BooleanOperations,
  Matrix,
  ORIENTATION,
  Point,
  Polygon,
} from "@flatten-js/core"
import {
  type AnyCircuitElement,
  type LayerRef,
  getRotationBetweenPcbPin1Locations,
} from "circuit-json"
import { joinImportedCourtyardOutlines } from "lib/utils/join-imported-courtyard-outlines"
import { getPinNumberFromLabels } from "lib/utils/getPortFromHints"
import {
  compose,
  applyToPoint,
  flipY,
  identity,
  rotateDEG,
  translate,
} from "transformation-matrix"

export type CourtyardComparison = {
  uncoveredArea: number
  hasRigidPinAlignment: boolean
}

/**
 * Remove placement orientation from board-space geometry (right-handed mm,
 * +X right, +Y top, +Z above the board). Translation is retained here and
 * aligned below using corresponding numbered pin centers, never copper edges.
 * Bare library geometry supplies its side through the pad/courtyard layers;
 * mixed sides without component metadata do not establish a unique frame.
 */
const getCourtyardGeometry = (footprint: AnyCircuitElement[]) => {
  const pcbComponent = footprint.find((elm) => elm.type === "pcb_component")
  const ccwPlacementRotationDegrees = pcbComponent?.rotation ?? 0
  const courtyardElements = footprint.filter(
    (elm) =>
      elm.type === "pcb_courtyard_rect" ||
      elm.type === "pcb_courtyard_circle" ||
      elm.type === "pcb_courtyard_outline" ||
      elm.type === "pcb_courtyard_polygon" ||
      elm.type === "pcb_courtyard_pill",
  )
  const pads = structuredClone(
    footprint.filter(
      (elm) => elm.type === "pcb_smtpad" || elm.type === "pcb_plated_hole",
    ),
  )
  let footprintLayer = pcbComponent?.layer
  if (!footprintLayer) {
    const primitiveLayers = new Set<LayerRef>(
      courtyardElements.map((elm) => elm.layer),
    )
    for (const pad of pads) {
      if (pad.type === "pcb_smtpad") primitiveLayers.add(pad.layer)
    }
    if (primitiveLayers.size !== 1) return undefined
    const [primitiveLayer] = primitiveLayers
    if (primitiveLayer !== "top" && primitiveLayer !== "bottom")
      return undefined
    footprintLayer = primitiveLayer
  }
  let joinedOutlines
  try {
    joinedOutlines = joinImportedCourtyardOutlines(
      courtyardElements.filter((elm) => elm.type === "pcb_courtyard_outline"),
      "component footprint",
    )
  } catch {
    // An incomplete optional courtyard is unknown, not a failed part lookup.
    return undefined
  }
  const courtyards = courtyardElements.flatMap((elm) => {
    if (elm.type !== "pcb_courtyard_outline" || elm.outline.length !== 2)
      return [elm]
    const outline = joinedOutlines.get(elm)
    return outline ? [{ ...elm, outline }] : []
  })
  const courtyardPolygons = courtyards
    .filter((courtyard) => courtyard.layer === footprintLayer)
    .map((courtyard) => {
      switch (courtyard.type) {
        case "pcb_courtyard_rect":
          return roundedRectangle(
            courtyard.center,
            courtyard.width,
            courtyard.height,
            0,
            courtyard.ccw_rotation ?? 0,
          )
        case "pcb_courtyard_circle":
          return circlePolygon(courtyard.center, courtyard.radius)
        case "pcb_courtyard_pill":
          return roundedRectangle(
            courtyard.center,
            courtyard.width,
            courtyard.height,
            courtyard.radius,
          )
        case "pcb_courtyard_polygon":
          return new Polygon(
            courtyard.points.map(({ x, y }) => new Point(x, y)),
          )
        case "pcb_courtyard_outline":
          return new Polygon(
            courtyard.outline.map(({ x, y }) => new Point(x, y)),
          )
      }
    })
  if (!courtyardPolygons.length) return undefined
  // Invert the parent rotation then primitive flip from
  // PrimitiveComponent._computePcbGlobalTransformBeforeLayout (parent * flipY).
  const boardToTopViewTransform = compose(
    footprintLayer === "bottom" ? flipY() : identity(),
    rotateDEG(-ccwPlacementRotationDegrees),
  )
  const boardToTopViewMatrix = new Matrix(
    boardToTopViewTransform.a,
    boardToTopViewTransform.b,
    boardToTopViewTransform.c,
    boardToTopViewTransform.d,
    boardToTopViewTransform.e,
    boardToTopViewTransform.f,
  )
  const polygons = courtyardPolygons.map((polygon) => {
    const normalized = polygon.transform(boardToTopViewMatrix)
    if (normalized.orientation() === ORIENTATION.CW) normalized.reverse()
    return normalized
  })
  transformPCBElements(pads, boardToTopViewTransform)
  const numberedPadCenters = pads.flatMap((pad) => {
    const pinNumber = getPinNumberFromLabels(
      (pad.port_hints ?? []).map((hint) => hint.trim().toLowerCase()),
    )
    if (pinNumber === null) return []
    const bounds = getPcbElementBounds(pad)
    const spanX = bounds ? Math.max(0, bounds.maxX - bounds.minX) : 0
    const spanY = bounds ? Math.max(0, bounds.maxY - bounds.minY) : 0
    // Plated-hole and ordinary SMT records already carry the pin position.
    // An asymmetric copper land must not move that anchor. Polygon SMT pads
    // have no x/y anchor, matching analyzePcbPin1Location's bounds fallback.
    if (pad.type === "pcb_plated_hole" || pad.shape !== "polygon") {
      return [{ pinNumber, x: pad.x, y: pad.y, spanX, spanY }]
    }
    if (!bounds) return []
    return [
      {
        pinNumber,
        x: (bounds.minX + bounds.maxX) / 2,
        y: (bounds.minY + bounds.maxY) / 2,
        spanX,
        spanY,
      },
    ]
  })
  return {
    polygons,
    // A lead and tab can share a pin number. Use the remaining unique pins
    // as anchors rather than choosing one copper shape or skipping the part.
    numberedPadCenters: numberedPadCenters.filter(
      (pad) =>
        numberedPadCenters.filter(
          (otherPad) => otherPad.pinNumber === pad.pinNumber,
        ).length === 1,
    ),
    pin1Location: analyzePcbPin1Location(pads),
  }
}

/**
 * Compare top-view footprint polygons in mm (+X right, +Y top).
 * Aligns on the centroid of matching numbered pin centers after pin-1 frame
 * rotation and accepts per-pin pitch differences up to half of the smaller pad
 * span on each axis so compatible land patterns (e.g. IPC vs supplier 0603)
 * still run polygon containment, while swapped pins fall back to area bounds.
 */
export const compareReferenceCourtyard = (
  localFootprint: AnyCircuitElement[],
  referenceFootprint: AnyCircuitElement[],
): CourtyardComparison | undefined => {
  const localGeometry = getCourtyardGeometry(localFootprint)
  const referenceGeometry = getCourtyardGeometry(referenceFootprint)
  if (!localGeometry?.pin1Location || !referenceGeometry?.pin1Location)
    return undefined
  const ccwPinFrameRotationDegrees = getRotationBetweenPcbPin1Locations(
    referenceGeometry.pin1Location,
    localGeometry.pin1Location,
  )
  if (ccwPinFrameRotationDegrees === null) return undefined
  const referenceToLocalRotation = rotateDEG(ccwPinFrameRotationDegrees)
  const pinDisplacements = localGeometry.numberedPadCenters.flatMap(
    (localPinCenter) => {
      const referencePinCenter = referenceGeometry.numberedPadCenters.find(
        (pad) => pad.pinNumber === localPinCenter.pinNumber,
      )
      if (!referencePinCenter) return []
      const rotatedReferenceCenter = applyToPoint(
        referenceToLocalRotation,
        referencePinCenter,
      )
      const rotatedReferenceSpanX =
        Math.abs(referenceToLocalRotation.a) * referencePinCenter.spanX +
        Math.abs(referenceToLocalRotation.c) * referencePinCenter.spanY
      const rotatedReferenceSpanY =
        Math.abs(referenceToLocalRotation.b) * referencePinCenter.spanX +
        Math.abs(referenceToLocalRotation.d) * referencePinCenter.spanY
      return [
        {
          x: localPinCenter.x - rotatedReferenceCenter.x,
          y: localPinCenter.y - rotatedReferenceCenter.y,
          toleranceX: Math.max(
            1e-6,
            0.5 * Math.min(localPinCenter.spanX, rotatedReferenceSpanX),
          ),
          toleranceY: Math.max(
            1e-6,
            0.5 * Math.min(localPinCenter.spanY, rotatedReferenceSpanY),
          ),
        },
      ]
    },
  )
  if (pinDisplacements.length < 2) return undefined
  const referenceCourtyard = referenceGeometry.polygons.reduce(
    (union, polygon) => BooleanOperations.unify(union, polygon),
  )
  const translation = {
    x:
      pinDisplacements.reduce((sum, pin) => sum + pin.x, 0) /
      pinDisplacements.length,
    y:
      pinDisplacements.reduce((sum, pin) => sum + pin.y, 0) /
      pinDisplacements.length,
  }
  const hasRigidPinAlignment = pinDisplacements.every(
    (pin) =>
      Math.abs(pin.x - translation.x) <= pin.toleranceX + 1e-6 &&
      Math.abs(pin.y - translation.y) <= pin.toleranceY + 1e-6,
  )
  if (!hasRigidPinAlignment) {
    const localCourtyard = localGeometry.polygons.reduce((union, polygon) =>
      BooleanOperations.unify(union, polygon),
    )
    // A smaller area cannot contain a larger one under any translation.
    return {
      uncoveredArea: Math.max(
        0,
        referenceCourtyard.area() - localCourtyard.area(),
      ),
      hasRigidPinAlignment: false,
    }
  }
  const referenceToLocalTransform = compose(
    translate(translation.x, translation.y),
    referenceToLocalRotation,
  )
  let uncovered = referenceCourtyard.transform(
    new Matrix(
      referenceToLocalTransform.a,
      referenceToLocalTransform.b,
      referenceToLocalTransform.c,
      referenceToLocalTransform.d,
      referenceToLocalTransform.e,
      referenceToLocalTransform.f,
    ),
  )
  for (const localCourtyard of localGeometry.polygons) {
    uncovered = BooleanOperations.subtract(uncovered, localCourtyard)
  }
  return { uncoveredArea: uncovered.area(), hasRigidPinAlignment: true }
}
