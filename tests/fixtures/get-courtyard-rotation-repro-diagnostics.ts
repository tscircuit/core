import type { CircuitJson, PcbComponent, PcbSmtPad } from "circuit-json"
import {
  applyToPoint,
  compose,
  rotateDEG,
  translate,
} from "transformation-matrix"

type PcbComponentId = PcbComponent["pcb_component_id"]
type PcbWorldPoint = { x: number; y: number }

/** Bounding corners in PCB-world mm, +X right/+Y up, positive rotation CCW. */
const getPadBoundingCorners = (pad: PcbSmtPad): PcbWorldPoint[] => {
  if (pad.shape === "circle") {
    return [
      { x: pad.x - pad.radius, y: pad.y - pad.radius },
      { x: pad.x + pad.radius, y: pad.y - pad.radius },
      { x: pad.x + pad.radius, y: pad.y + pad.radius },
      { x: pad.x - pad.radius, y: pad.y + pad.radius },
    ]
  }
  if (pad.shape === "polygon") return pad.points
  const rotationDegrees = pad.shape === "rotated_rect" ? pad.ccw_rotation : 0
  const padToPcbWorld = compose(
    translate(pad.x, pad.y),
    rotateDEG(rotationDegrees),
  )
  return [
    { x: -pad.width / 2, y: -pad.height / 2 },
    { x: pad.width / 2, y: -pad.height / 2 },
    { x: pad.width / 2, y: pad.height / 2 },
    { x: -pad.width / 2, y: pad.height / 2 },
  ].map((corner) => applyToPoint(padToPcbWorld, corner))
}

const getPadCornersOutsideBounds = (
  bounds: { minX: number; maxX: number; minY: number; maxY: number },
  pads: PcbSmtPad[],
): PcbWorldPoint[] => {
  const toleranceMm = 1e-6
  return pads
    .flatMap(getPadBoundingCorners)
    .filter(
      (corner) =>
        corner.x < bounds.minX - toleranceMm ||
        corner.x > bounds.maxX + toleranceMm ||
        corner.y < bounds.minY - toleranceMm ||
        corner.y > bounds.maxY + toleranceMm,
    )
}

/** Measure the axis-aligned courtyard bounds consumed by calculate-packing. */
export const getCourtyardRotationReproDiagnostics = (
  circuitJson: CircuitJson,
) => {
  const courtyardRects = circuitJson.filter(
    (element) => element.type === "pcb_courtyard_rect",
  )
  const pads = circuitJson.filter((element) => element.type === "pcb_smtpad")
  const pcbComponents = circuitJson.filter(
    (element) => element.type === "pcb_component",
  )
  const sourceComponents = circuitJson.filter(
    (element) => element.type === "source_component",
  )
  const getReferenceDesignator = (pcbComponentId: PcbComponentId) => {
    const pcbComponent = pcbComponents.find(
      (candidate) => candidate.pcb_component_id === pcbComponentId,
    )
    return sourceComponents.find(
      (candidate) =>
        candidate.source_component_id === pcbComponent?.source_component_id,
    )?.name
  }
  const getPadsForComponent = (pcbComponentId: PcbComponentId) =>
    pads.filter((pad) => pad.pcb_component_id === pcbComponentId)
  const rectanglePadCounts = courtyardRects
    .map((courtyard) => getPadsForComponent(courtyard.pcb_component_id).length)
    .sort()
  const padsOutsideCourtyardRect: Record<string, unknown> = {}
  for (const courtyard of courtyardRects) {
    const outside = getPadCornersOutsideBounds(
      {
        minX: courtyard.center.x - courtyard.width / 2,
        maxX: courtyard.center.x + courtyard.width / 2,
        minY: courtyard.center.y - courtyard.height / 2,
        maxY: courtyard.center.y + courtyard.height / 2,
      },
      getPadsForComponent(courtyard.pcb_component_id),
    )
    if (outside.length > 0) {
      padsOutsideCourtyardRect[
        getReferenceDesignator(courtyard.pcb_component_id)!
      ] = {
        courtyard: {
          center: courtyard.center,
          width: courtyard.width,
          height: courtyard.height,
          ccw_rotation: courtyard.ccw_rotation,
        },
        padCornersOutside: outside.length,
      }
    }
  }
  const outlines = circuitJson.filter(
    (element) => element.type === "pcb_courtyard_outline",
  )
  const outlinePadCornersOutside = outlines.flatMap((courtyard) =>
    getPadCornersOutsideBounds(
      {
        minX: Math.min(...courtyard.outline.map((point) => point.x)),
        maxX: Math.max(...courtyard.outline.map((point) => point.x)),
        minY: Math.min(...courtyard.outline.map((point) => point.y)),
        maxY: Math.max(...courtyard.outline.map((point) => point.y)),
      },
      getPadsForComponent(courtyard.pcb_component_id),
    ),
  )
  return {
    rectangleNames: courtyardRects
      .map((courtyard) => getReferenceDesignator(courtyard.pcb_component_id))
      .sort(),
    rectanglePadCounts,
    padsOutsideCourtyardRect,
    outlineCount: outlines.length,
    outlinePadCornersOutside,
  }
}

/** Show the same center/width/height-only interpretation as the packing consumer. */
export const getCourtyardRectPackingView = (
  circuitJson: CircuitJson,
): CircuitJson =>
  circuitJson.map((element) => {
    if (element.type !== "pcb_courtyard_rect") return element
    return { ...element, ccw_rotation: undefined }
  })
