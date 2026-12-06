import {
  analyzePcbPin1Location,
  getPlatedHolePolygon,
  getSmtPadPolygon,
  placePolygon,
  transformPCBElements,
} from "@tscircuit/circuit-json-util"
import { BooleanOperations, Matrix, ORIENTATION } from "@flatten-js/core"
import { convertCircuitJsonToFlattenJs } from "@tscircuit/circuit-json-to-flattenjs"
import type { Bounds } from "@tscircuit/math-utils"
import {
  type PartsEngine,
  type SupplierName,
  type SupplierPartNumbers,
  supplierProps,
} from "@tscircuit/props"
import {
  type AnyCircuitElement,
  getRotationBetweenPcbPin1Locations,
  source_part_not_found_warning,
  supplier_footprint_mismatch_warning,
} from "circuit-json"
import { fetchPartCircuitJsonWithoutDatasheet } from "lib/utils/fetch-part-circuit-json-with-datasheet"
import { joinImportedCourtyardOutlines } from "lib/utils/join-imported-courtyard-outlines"
import { fetchDatasheetReferenceFootprint } from "lib/utils/footprints/fetch-datasheet-reference-footprint"
import {
  compose,
  flipY,
  identity,
  rotateDEG,
  translate,
} from "transformation-matrix"
import type { NormalComponent } from "./NormalComponent"

const SUPPLIER_FOOTPRINT_IOU_WARNING_THRESHOLD = 0.8

type SupplierPartCandidate = {
  supplierName: SupplierName
  supplierPartNumber: string
}

const supplierNames = supplierProps.shape.supplierPartNumbers.unwrap().keySchema
  .options satisfies SupplierName[]

const isValidBounds = (bounds: Bounds) =>
  Number.isFinite(bounds.minX) &&
  Number.isFinite(bounds.minY) &&
  Number.isFinite(bounds.maxX) &&
  Number.isFinite(bounds.maxY) &&
  bounds.maxX > bounds.minX &&
  bounds.maxY > bounds.minY

/**
 * Bounds of copper points in mm (+X right, +Y up), with board-space placement
 * rotation removed. Translation and layer reflection do not affect centered IoU.
 */
const getCopperBounds = (
  elements: AnyCircuitElement[],
  ccwRotationDegrees = 0,
): Bounds | null => {
  const bounds: Bounds = {
    minX: Infinity,
    minY: Infinity,
    maxX: -Infinity,
    maxY: -Infinity,
  }
  for (const element of elements) {
    if (element.type !== "pcb_smtpad" && element.type !== "pcb_plated_hole")
      continue
    // SMT pads encode rotation; polygon plated holes may need the component rotation fallback.
    const polygon =
      element.type === "pcb_smtpad"
        ? getSmtPadPolygon(element)
        : getPlatedHolePolygon(element, ccwRotationDegrees)
    const box = placePolygon(polygon, { x: 0, y: 0 }, -ccwRotationDegrees).box
    bounds.minX = Math.min(bounds.minX, box.xmin)
    bounds.minY = Math.min(bounds.minY, box.ymin)
    bounds.maxX = Math.max(bounds.maxX, box.xmax)
    bounds.maxY = Math.max(bounds.maxY, box.ymax)
  }
  if (!isValidBounds(bounds)) return null
  return bounds
}

const getBoundsSize = (bounds: Bounds) => ({
  width: bounds.maxX - bounds.minX,
  height: bounds.maxY - bounds.minY,
})

const getCenteredBoundsIou = (
  boundsA: Bounds,
  boundsB: Bounds,
  opts?: { rotateB?: boolean },
) => {
  const sizeA = getBoundsSize(boundsA)
  const sizeB = getBoundsSize(boundsB)
  const bWidth = opts?.rotateB ? sizeB.height : sizeB.width
  const bHeight = opts?.rotateB ? sizeB.width : sizeB.height

  const intersectionWidth = Math.min(sizeA.width, bWidth)
  const intersectionHeight = Math.min(sizeA.height, bHeight)
  const intersectionArea = intersectionWidth * intersectionHeight
  const unionArea =
    sizeA.width * sizeA.height + bWidth * bHeight - intersectionArea

  if (unionArea <= 0) return 0
  return intersectionArea / unionArea
}

const getBestBoundsIou = (localBounds: Bounds, supplierBounds: Bounds) =>
  Math.max(
    getCenteredBoundsIou(localBounds, supplierBounds),
    getCenteredBoundsIou(localBounds, supplierBounds, { rotateB: true }),
  )

/**
 * Normalize existing courtyard polygons to the unrotated top-view copper center
 * (right-handed mm, +X right, +Y top, +Z above the board). Remove placement;
 * do not modify either footprint or persist another geometry representation.
 */
const getCourtyardGeometry = (footprint: AnyCircuitElement[]) => {
  const pcbComponent = footprint.find((elm) => elm.type === "pcb_component")
  const rotation = pcbComponent?.rotation ?? 0
  const copperBounds = getCopperBounds(footprint, rotation)
  if (!copperBounds) return undefined
  const courtyardElements = footprint.filter((elm) =>
    elm.type.startsWith("pcb_courtyard_"),
  )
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
  const { elements, warnings } = convertCircuitJsonToFlattenJs(courtyards, {
    roles: ["courtyard"],
    layer: pcbComponent?.layer,
  })
  if (warnings.length || !elements.length) return undefined
  const transform = compose(
    pcbComponent?.layer === "bottom" ? flipY() : identity(),
    translate(
      -(copperBounds.minX + copperBounds.maxX) / 2,
      -(copperBounds.minY + copperBounds.maxY) / 2,
    ),
    rotateDEG(-rotation),
  )
  const matrix = new Matrix(
    transform.a,
    transform.b,
    transform.c,
    transform.d,
    transform.e,
    transform.f,
  )
  const polygons = elements.flatMap(({ shapes }) =>
    shapes.map((polygon) => {
      const normalized = polygon.transform(matrix)
      if (normalized.orientation() === ORIENTATION.CW) normalized.reverse()
      return normalized
    }),
  )
  const pads = structuredClone(
    footprint.filter(
      (elm) => elm.type === "pcb_smtpad" || elm.type === "pcb_plated_hole",
    ),
  )
  transformPCBElements(pads, transform)
  return { polygons, pin1Location: analyzePcbPin1Location(pads) }
}

/**
 * Compare placed board and reference footprints in the normalized top-view frame
 * above; return uncovered reference area in mm². Missing geometry is unknown.
 * Align the reference by the numbered pads, never by whichever courtyard
 * rotation happens to fit. An unresolved pin frame remains unvalidated.
 */
const getUncoveredReferenceCourtyardArea = (
  localFootprint: AnyCircuitElement[],
  referenceFootprint: AnyCircuitElement[],
) => {
  const localGeometry = getCourtyardGeometry(localFootprint)
  const referenceGeometry = getCourtyardGeometry(referenceFootprint)
  if (!localGeometry?.pin1Location || !referenceGeometry?.pin1Location)
    return undefined
  const rotation = getRotationBetweenPcbPin1Locations(
    referenceGeometry.pin1Location,
    localGeometry.pin1Location,
  )
  if (rotation === null) return undefined
  const referenceCourtyard = referenceGeometry.polygons.reduce(
    (union, polygon) => BooleanOperations.unify(union, polygon),
  )
  let uncovered = referenceCourtyard.rotate((rotation * Math.PI) / 180)
  for (const localCourtyard of localGeometry.polygons) {
    uncovered = BooleanOperations.subtract(uncovered, localCourtyard)
  }
  return uncovered.area()
}

const getSupplierPartCandidates = (
  supplierPartNumbers?: SupplierPartNumbers,
): SupplierPartCandidate[] => {
  if (!supplierPartNumbers) return []

  const candidates: SupplierPartCandidate[] = []
  for (const supplierName of supplierNames) {
    const partNumbers = supplierPartNumbers[supplierName]
    if (!Array.isArray(partNumbers)) continue

    for (const supplierPartNumber of partNumbers) {
      if (!supplierPartNumber) continue
      candidates.push({ supplierName, supplierPartNumber })
    }
  }

  return candidates
}

export function NormalComponent_doInitialSupplierFootprintMismatchWarning(
  component: NormalComponent<any, any>,
) {
  if (component.root?.pcbDisabled) return
  if (component.props.doNotPlace) return
  if (component.props.footprint === undefined) return
  if (component.getInheritedProperty("bomDisabled")) return
  if (component.getInheritedProperty("partsEngineDisabled")) return

  const partsEngine = component.getInheritedProperty("partsEngine") as
    | PartsEngine
    | undefined
  if (!partsEngine?.fetchPartCircuitJson) return

  const { db } = component.root!
  const sourceComponent = db.source_component.get(
    component.source_component_id!,
  )
  if (!sourceComponent?.supplier_part_numbers) return
  if (!component.pcb_component_id) return
  if (component._hasStartedSupplierFootprintMismatchWarningCheck) return

  const supplierPartCandidates = getSupplierPartCandidates(
    sourceComponent.supplier_part_numbers,
  )
  if (supplierPartCandidates.length === 0) return

  const localCopperElements = [
    ...db.pcb_smtpad.list({ pcb_component_id: component.pcb_component_id }),
    ...db.pcb_plated_hole.list({
      pcb_component_id: component.pcb_component_id,
    }),
  ] as AnyCircuitElement[]
  const pcbComponent = db.pcb_component.get(component.pcb_component_id)!
  const pcbComponentFilter = { pcb_component_id: component.pcb_component_id }
  const localFootprint = [
    pcbComponent,
    ...localCopperElements,
    ...db.pcb_courtyard_rect.list(pcbComponentFilter),
    ...db.pcb_courtyard_circle.list(pcbComponentFilter),
    ...db.pcb_courtyard_outline.list(pcbComponentFilter),
    ...db.pcb_courtyard_polygon.list(pcbComponentFilter),
    ...db.pcb_courtyard_pill.list(pcbComponentFilter),
  ]
  const localBounds = getCopperBounds(
    localCopperElements,
    pcbComponent.rotation,
  )
  if (!localBounds) return

  component._hasStartedSupplierFootprintMismatchWarningCheck = true

  component._queueAsyncEffect("check-supplier-footprint-mismatch", async () => {
    const { db } = component.root!
    const fetchPartCircuitJson = partsEngine.fetchPartCircuitJson!

    for (const supplierPartCandidate of supplierPartCandidates) {
      const { supplierName, supplierPartNumber } = supplierPartCandidate
      try {
        const supplierCircuitJson =
          (await Promise.resolve(
            fetchPartCircuitJsonWithoutDatasheet(fetchPartCircuitJson, {
              supplierPartNumber,
              platformFetch: component.root?.platform?.platformFetch,
            }),
          )) ?? null
        if (!supplierCircuitJson?.length) continue

        const supplierBounds = getCopperBounds(supplierCircuitJson)
        if (!supplierBounds) continue

        const footprintCopperIou = getBestBoundsIou(localBounds, supplierBounds)
        let uncoveredCourtyardArea: number | undefined
        let referenceLabel = `${supplierName}:${supplierPartNumber}`
        if (footprintCopperIou >= SUPPLIER_FOOTPRINT_IOU_WARNING_THRESHOLD) {
          // Supplier identity can supply a missing part number, but its
          // geometry must not become the independent datasheet reference.
          const manufacturerPartNumber =
            sourceComponent.manufacturer_part_number ??
            supplierCircuitJson.find((elm) => elm.type === "source_component")
              ?.manufacturer_part_number
          let datasheetReference: AnyCircuitElement[] | undefined
          if (manufacturerPartNumber) {
            try {
              datasheetReference = await fetchDatasheetReferenceFootprint(
                manufacturerPartNumber,
                component.root?.platform,
              )
            } catch {
              // Optional lookup failures leave the reference unknown.
            }
          }
          if (datasheetReference) {
            uncoveredCourtyardArea = getUncoveredReferenceCourtyardArea(
              localFootprint,
              datasheetReference,
            )
            if (uncoveredCourtyardArea !== undefined)
              referenceLabel = `datasheet ${manufacturerPartNumber}`
          }
          // A reference without a usable courtyard/pin frame is unknown. It
          // must not suppress a known mismatch against the supplier courtyard.
          if (uncoveredCourtyardArea === undefined)
            uncoveredCourtyardArea = getUncoveredReferenceCourtyardArea(
              localFootprint,
              supplierCircuitJson,
            )
          // Numerical area noise at coincident edges, not an assembly margin.
          if (
            uncoveredCourtyardArea === undefined ||
            uncoveredCourtyardArea <= 1e-6
          )
            return
        }

        const footprintLabel =
          typeof component.props.footprint === "string"
            ? `"${component.props.footprint}"`
            : "the provided footprint"
        const roundedIou = Number(footprintCopperIou.toFixed(4))
        const warning = supplier_footprint_mismatch_warning.parse({
          type: "supplier_footprint_mismatch_warning",
          message:
            uncoveredCourtyardArea === undefined
              ? `${component.getDisplayName()} footprint ${footprintLabel} does not match supplier footprint ${supplierName}:${supplierPartNumber} (copper IoU ${roundedIou}).`
              : `${component.getDisplayName()} courtyard does not contain the reference courtyard for ${referenceLabel} (${uncoveredCourtyardArea.toFixed(2)} mm² uncovered). Adjust the courtyard to contain the reference outline.`,
          source_component_id: component.source_component_id!,
          pcb_component_id: component.pcb_component_id,
          pcb_group_id: component.getGroup()?.pcb_group_id ?? undefined,
          subcircuit_id: component.getSubcircuit()?.subcircuit_id ?? undefined,
          supplier_name: supplierName,
          supplier_part_number: supplierPartNumber,
          footprint_copper_intersection_over_union: roundedIou,
        })

        db.supplier_footprint_mismatch_warning.insert(warning)
        return
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : String(error)
        const warning = source_part_not_found_warning.parse({
          type: "source_part_not_found_warning",
          message: `Failed to fetch supplier footprint for ${component.getDisplayName()} (${supplierName}:${supplierPartNumber}): ${errorMessage}`,
          source_component_id: component.source_component_id ?? undefined,
          subcircuit_id: component.getSubcircuit()?.subcircuit_id ?? undefined,
          supplier_name: supplierName,
          supplier_part_number: supplierPartNumber,
        })
        db.source_part_not_found_warning.insert(warning)
        return
      }
    }
  })
}
