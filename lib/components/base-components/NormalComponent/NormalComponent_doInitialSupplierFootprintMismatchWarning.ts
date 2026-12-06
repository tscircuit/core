import {
  analyzePcbPin1Location,
  getPlatedHolePolygon,
  getPcbElementBounds,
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
  source_component_misconfigured_error,
} from "circuit-json"
import { fetchPartCircuitJsonWithoutDatasheet } from "lib/utils/fetch-part-circuit-json-with-datasheet"
import { joinImportedCourtyardOutlines } from "lib/utils/join-imported-courtyard-outlines"
import { fetchDatasheetReferenceFootprint } from "lib/utils/footprints/fetch-datasheet-reference-footprint"
import { getPinNumberFromLabels } from "lib/utils/getPortFromHints"
import {
  compose,
  applyToPoint,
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
 * Remove placement orientation from board-space geometry (right-handed mm,
 * +X right, +Y top, +Z above the board). Translation is retained here and
 * aligned below using corresponding numbered pin centers, never copper edges.
 */
const getCourtyardGeometry = (footprint: AnyCircuitElement[]) => {
  const pcbComponent = footprint.find((elm) => elm.type === "pcb_component")
  const ccwPlacementRotationDegrees = pcbComponent?.rotation ?? 0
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
  // Invert the parent rotation then primitive flip from
  // PrimitiveComponent._computePcbGlobalTransformBeforeLayout (parent * flipY).
  const boardToTopViewTransform = compose(
    pcbComponent?.layer === "bottom" ? flipY() : identity(),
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
  const polygons = elements.flatMap(({ shapes }) =>
    shapes.map((polygon) => {
      const normalized = polygon.transform(boardToTopViewMatrix)
      if (normalized.orientation() === ORIENTATION.CW) normalized.reverse()
      return normalized
    }),
  )
  const pads = structuredClone(
    footprint.filter(
      (elm) => elm.type === "pcb_smtpad" || elm.type === "pcb_plated_hole",
    ),
  )
  transformPCBElements(pads, boardToTopViewTransform)
  const numberedPadCenters = pads.flatMap((pad) => {
    const pinNumber = getPinNumberFromLabels(
      (pad.port_hints ?? []).map((hint) => hint.trim().toLowerCase()),
    )
    const bounds = getPcbElementBounds(pad)
    if (pinNumber === null || !bounds) return []
    return [
      {
        pinNumber,
        x: (bounds.minX + bounds.maxX) / 2,
        y: (bounds.minY + bounds.maxY) / 2,
      },
    ]
  })
  // Multiple copper shapes for one pin do not define an unambiguous pin center.
  if (
    new Set(numberedPadCenters.map((pad) => pad.pinNumber)).size !==
    numberedPadCenters.length
  )
    return undefined
  return {
    polygons,
    numberedPadCenters,
    pin1Location: analyzePcbPin1Location(pads),
  }
}

/**
 * Compare top-view footprint polygons in mm; return uncovered area in mm².
 * Numbered pins determine rotation. The mean displacement of corresponding
 * pin centers determines translation, allowing different land dimensions
 * without moving the mechanical frame. No scale or courtyard fitting is used.
 */
const getUncoveredReferenceCourtyardArea = (
  localFootprint: AnyCircuitElement[],
  referenceFootprint: AnyCircuitElement[],
) => {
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
      return [
        {
          x: localPinCenter.x - rotatedReferenceCenter.x,
          y: localPinCenter.y - rotatedReferenceCenter.y,
        },
      ]
    },
  )
  if (pinDisplacements.length < 2) return undefined
  const referenceToLocalTransform = compose(
    translate(
      pinDisplacements.reduce((sum, pin) => sum + pin.x, 0) /
        pinDisplacements.length,
      pinDisplacements.reduce((sum, pin) => sum + pin.y, 0) /
        pinDisplacements.length,
    ),
    referenceToLocalRotation,
  )
  const referenceCourtyard = referenceGeometry.polygons.reduce(
    (union, polygon) => BooleanOperations.unify(union, polygon),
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

const insertFootprintMismatchWarning = (
  {
    supplierPartCandidate,
    footprintCopperIou,
    uncoveredCourtyardArea,
    referenceLabel,
  }: {
    supplierPartCandidate?: SupplierPartCandidate
    footprintCopperIou: number
    uncoveredCourtyardArea?: number
    referenceLabel: string
  },
  component: NormalComponent,
) => {
  const footprint = component.props.footprint ?? component.resolveFootprint()
  const footprintLabel =
    typeof footprint === "string" ? `"${footprint}"` : "the provided footprint"
  const roundedIou = Number(footprintCopperIou.toFixed(4))
  component.root!.db.supplier_footprint_mismatch_warning.insert(
    supplier_footprint_mismatch_warning.parse({
      type: "supplier_footprint_mismatch_warning",
      message:
        uncoveredCourtyardArea === undefined
          ? `${component.getDisplayName()} footprint ${footprintLabel} does not match supplier footprint ${referenceLabel} (copper IoU ${roundedIou}).`
          : `${component.getDisplayName()} courtyard does not contain the reference courtyard for ${referenceLabel} (${uncoveredCourtyardArea.toFixed(2)} mm² uncovered). Adjust the courtyard to contain the reference outline.`,
      source_component_id: component.source_component_id!,
      pcb_component_id: component.pcb_component_id,
      pcb_group_id: component.getGroup()?.pcb_group_id ?? undefined,
      subcircuit_id: component.getSubcircuit()?.subcircuit_id ?? undefined,
      supplier_name: supplierPartCandidate?.supplierName,
      supplier_part_number: supplierPartCandidate?.supplierPartNumber,
      footprint_copper_intersection_over_union: roundedIou,
    }),
  )
}

/** Return whether the independent courtyard could be compared, including a match. */
const checkDatasheetCourtyard = async (
  {
    manufacturerPartNumber,
    localFootprint,
    localBounds,
    supplierPartCandidate,
    supplierBounds,
  }: {
    manufacturerPartNumber: string
    localFootprint: AnyCircuitElement[]
    localBounds: Bounds
    supplierPartCandidate?: SupplierPartCandidate
    supplierBounds?: Bounds | null
  },
  component: NormalComponent,
) => {
  try {
    const datasheetFootprint = await fetchDatasheetReferenceFootprint(
      manufacturerPartNumber,
      component.root?.platform,
    )
    if (!datasheetFootprint) return false
    const uncoveredCourtyardArea = getUncoveredReferenceCourtyardArea(
      localFootprint,
      datasheetFootprint,
    )
    if (uncoveredCourtyardArea === undefined) return false
    // Use measured reference copper when supplier geometry is unavailable;
    // never invent an IoU to populate the existing diagnostic.
    const diagnosticBounds =
      supplierBounds ?? getCopperBounds(datasheetFootprint)
    if (!diagnosticBounds) return false
    if (uncoveredCourtyardArea > 1e-6) {
      insertFootprintMismatchWarning(
        {
          supplierPartCandidate,
          footprintCopperIou: getBestBoundsIou(localBounds, diagnosticBounds),
          uncoveredCourtyardArea,
          referenceLabel: `datasheet ${manufacturerPartNumber}`,
        },
        component,
      )
    }
    return true
  } catch {
    // Optional lookup or malformed reference geometry remains unvalidated.
    return false
  }
}

export function NormalComponent_doInitialSupplierFootprintMismatchWarning(
  component: NormalComponent<any, any>,
) {
  if (component.root?.pcbDisabled) return
  if (component.props.doNotPlace) return
  if (!component.resolveFootprint()) return
  if (component.getInheritedProperty("bomDisabled")) return
  if (component.getInheritedProperty("partsEngineDisabled")) return

  const partsEngine = component.getInheritedProperty("partsEngine") as
    | PartsEngine
    | undefined
  const { db } = component.root!
  const sourceComponent = db.source_component.get(
    component.source_component_id!,
  )
  if (!sourceComponent || !component.pcb_component_id) return
  if (component._hasStartedSupplierFootprintMismatchWarningCheck) return

  const authoredManufacturerPartNumber =
    sourceComponent.manufacturer_part_number?.trim() || undefined
  const supplierPartCandidates = getSupplierPartCandidates(
    sourceComponent.supplier_part_numbers,
  )
  if (
    !authoredManufacturerPartNumber &&
    (!partsEngine?.fetchPartCircuitJson || !supplierPartCandidates.length)
  )
    return

  const pcbComponentFilter = { pcb_component_id: component.pcb_component_id }
  const localCopperElements = [
    ...db.pcb_smtpad.list(pcbComponentFilter),
    ...db.pcb_plated_hole.list(pcbComponentFilter),
  ]
  const pcbComponent = db.pcb_component.get(component.pcb_component_id)!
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
    const checkedManufacturerPartNumbers = new Set<string>()
    let hasConflictingManufacturerPartNumber = false
    const fetchPartCircuitJson = partsEngine?.fetchPartCircuitJson
    for (const supplierPartCandidate of supplierPartCandidates) {
      if (!fetchPartCircuitJson) break
      const { supplierName, supplierPartNumber } = supplierPartCandidate
      let supplierCircuitJson: AnyCircuitElement[] | null | undefined =
        undefined
      try {
        supplierCircuitJson = await fetchPartCircuitJsonWithoutDatasheet(
          fetchPartCircuitJson,
          {
            supplierPartNumber,
            platformFetch: component.root?.platform?.platformFetch,
          },
        )
      } catch {
        db.source_part_not_found_warning.insert(
          source_part_not_found_warning.parse({
            type: "source_part_not_found_warning",
            message: `Could not fetch supplier footprint for ${component.getDisplayName()} (${supplierName}:${supplierPartNumber}).`,
            source_component_id: component.source_component_id!,
            subcircuit_id:
              component.getSubcircuit()?.subcircuit_id ?? undefined,
            supplier_name: supplierName,
            supplier_part_number: supplierPartNumber,
          }),
        )
        continue
      }
      if (!supplierCircuitJson?.length) continue
      const importedManufacturerPartNumber =
        supplierCircuitJson
          .find((elm) => elm.type === "source_component")
          ?.manufacturer_part_number?.trim() || undefined
      if (
        authoredManufacturerPartNumber &&
        importedManufacturerPartNumber &&
        authoredManufacturerPartNumber.toLowerCase() !==
          importedManufacturerPartNumber.toLowerCase()
      ) {
        hasConflictingManufacturerPartNumber = true
        db.source_component_misconfigured_error.insert(
          source_component_misconfigured_error.parse({
            type: "source_component_misconfigured_error",
            error_type: "source_component_misconfigured_error",
            message: `${component.getDisplayName()} specifies manufacturer part ${authoredManufacturerPartNumber}, but selected supplier part ${supplierName}:${supplierPartNumber} identifies ${importedManufacturerPartNumber}. Use matching manufacturer and supplier part numbers.`,
            source_component_ids: [component.source_component_id!],
          }),
        )
      }
      const manufacturerPartNumber =
        importedManufacturerPartNumber ?? authoredManufacturerPartNumber
      const supplierBounds = getCopperBounds(supplierCircuitJson)
      if (supplierBounds) {
        const footprintCopperIou = getBestBoundsIou(localBounds, supplierBounds)
        if (footprintCopperIou < SUPPLIER_FOOTPRINT_IOU_WARNING_THRESHOLD) {
          insertFootprintMismatchWarning(
            {
              supplierPartCandidate,
              footprintCopperIou,
              referenceLabel: `${supplierName}:${supplierPartNumber}`,
            },
            component,
          )
          return
        }
      }
      if (
        manufacturerPartNumber &&
        !checkedManufacturerPartNumbers.has(
          manufacturerPartNumber.toLowerCase(),
        )
      ) {
        checkedManufacturerPartNumbers.add(manufacturerPartNumber.toLowerCase())
        if (
          await checkDatasheetCourtyard(
            {
              manufacturerPartNumber,
              localFootprint,
              localBounds,
              supplierPartCandidate,
              supplierBounds,
            },
            component,
          )
        )
          return
      }
      if (!supplierBounds) continue
      const uncoveredCourtyardArea = getUncoveredReferenceCourtyardArea(
        localFootprint,
        supplierCircuitJson,
      )
      if (
        uncoveredCourtyardArea !== undefined &&
        uncoveredCourtyardArea > 1e-6
      ) {
        insertFootprintMismatchWarning(
          {
            supplierPartCandidate,
            footprintCopperIou: getBestBoundsIou(localBounds, supplierBounds),
            uncoveredCourtyardArea,
            referenceLabel: `${supplierName}:${supplierPartNumber}`,
          },
          component,
        )
      }
      return
    }
    // Supplier failures and missing candidates must not block a known datasheet.
    if (
      authoredManufacturerPartNumber &&
      !hasConflictingManufacturerPartNumber &&
      !checkedManufacturerPartNumbers.has(
        authoredManufacturerPartNumber.toLowerCase(),
      )
    ) {
      await checkDatasheetCourtyard(
        {
          manufacturerPartNumber: authoredManufacturerPartNumber,
          localFootprint,
          localBounds,
          supplierPartCandidate: supplierPartCandidates[0],
        },
        component,
      )
    }
  })
}
