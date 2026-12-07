import {
  getPlatedHolePolygon,
  getSmtPadPolygon,
  placePolygon,
} from "@tscircuit/circuit-json-util"
import type { Bounds } from "@tscircuit/math-utils"
import {
  type PartsEngine,
  type SupplierName,
  type SupplierPartNumbers,
  supplierProps,
} from "@tscircuit/props"
import {
  type AnyCircuitElement,
  source_part_not_found_warning,
  supplier_footprint_mismatch_warning,
} from "circuit-json"
import { fetchPartCircuitJsonWithoutDatasheet } from "lib/utils/fetch-part-circuit-json-with-datasheet"
import { fetchDatasheetReferenceFootprint } from "lib/utils/footprints/fetch-datasheet-reference-footprint"
import {
  type CourtyardComparison,
  compareReferenceCourtyard,
} from "lib/utils/footprints/compare-reference-courtyard"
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
    courtyardComparison,
    referenceLabel,
  }: {
    supplierPartCandidate?: SupplierPartCandidate
    footprintCopperIou: number
    courtyardComparison?: CourtyardComparison
    referenceLabel: string
  },
  component: NormalComponent,
) => {
  const footprint = component.props.footprint ?? component.resolveFootprint()
  const footprintLabel =
    typeof footprint === "string" ? `"${footprint}"` : "the provided footprint"
  const roundedIou = Number(footprintCopperIou.toFixed(4))
  let message = `${component.getDisplayName()} footprint ${footprintLabel} does not match supplier footprint ${referenceLabel} (copper IoU ${roundedIou}).`
  if (courtyardComparison) {
    const { uncoveredArea, hasRigidPinAlignment } = courtyardComparison
    if (hasRigidPinAlignment) {
      message = `${component.getDisplayName()} courtyard does not contain the reference courtyard for ${referenceLabel} (${uncoveredArea.toFixed(2)} mm² uncovered). Adjust the courtyard to contain the reference outline.`
    } else if (uncoveredArea > 1e-6) {
      message = `${component.getDisplayName()} courtyard is too small to contain the reference courtyard for ${referenceLabel} (at least ${uncoveredArea.toFixed(2)} mm² uncovered by area). Its numbered pad centers do not share a rigid alignment with the reference; check the pin layout before comparing placement.`
    } else {
      message = `${component.getDisplayName()} courtyard could not be compared with ${referenceLabel} because its numbered pad centers do not share a rigid alignment. Check the pin layout and reference footprint; courtyard containment is unverified.`
    }
  }
  component.root!.db.supplier_footprint_mismatch_warning.insert(
    supplier_footprint_mismatch_warning.parse({
      type: "supplier_footprint_mismatch_warning",
      message,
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

/** Return whether the independent reference produced a comparison or warning. */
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
    const courtyardComparison = compareReferenceCourtyard(
      localFootprint,
      datasheetFootprint,
    )
    if (!courtyardComparison) return false
    // Use measured reference copper when supplier geometry is unavailable;
    // never invent an IoU to populate the existing diagnostic.
    const diagnosticBounds =
      supplierBounds ?? getCopperBounds(datasheetFootprint)
    if (!diagnosticBounds) return false
    if (
      courtyardComparison.uncoveredArea > 1e-6 ||
      !courtyardComparison.hasRigidPinAlignment
    ) {
      insertFootprintMismatchWarning(
        {
          supplierPartCandidate,
          footprintCopperIou: getBestBoundsIou(localBounds, diagnosticBounds),
          courtyardComparison,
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
    let canCheckAuthoredReference = true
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
        canCheckAuthoredReference = false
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
      const courtyardComparison = compareReferenceCourtyard(
        localFootprint,
        supplierCircuitJson,
      )
      if (
        courtyardComparison &&
        (courtyardComparison.uncoveredArea > 1e-6 ||
          !courtyardComparison.hasRigidPinAlignment)
      ) {
        insertFootprintMismatchWarning(
          {
            supplierPartCandidate,
            footprintCopperIou: getBestBoundsIou(localBounds, supplierBounds),
            courtyardComparison,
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
      canCheckAuthoredReference &&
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
