import { fp } from "@tscircuit/footprinter"
import { fetchDatasheetInformation } from "@tscircuit/parts-engine"
import { type PlatformConfig, supplierProps } from "@tscircuit/props"
import { parseLibraryFootprintRef } from "lib/components/base-components/NormalComponent/utils/parseLibraryFootprintRef"
import { parseFootprinterDefinition } from "./parse-footprinter-definition"

/** Read the separately maintained datasheet reference, never the supplier import. */
export const fetchDatasheetReferenceFootprint = async (
  manufacturerPartNumber: string,
  platform?: PlatformConfig,
) => {
  const datasheet = await fetchDatasheetInformation({
    manufacturerPartNumber,
    platformFetch: platform?.platformFetch,
  })
  const footprint = datasheet?.footprinterString
  if (!footprint || !datasheet.datasheetPdfUrls?.length) return undefined

  const libraryRef = parseLibraryFootprintRef(footprint)
  if (libraryRef) {
    // A second read of the same supplier import is not an independent reference.
    if (
      supplierProps.shape.supplierPartNumbers
        .unwrap()
        .keySchema.options.some(
          (supplier) => supplier === libraryRef.footprintLib,
        )
    )
      return undefined
    const resolver = platform?.footprintLibraryMap?.[libraryRef.footprintLib]
    if (typeof resolver !== "function") return undefined
    const result = await resolver(libraryRef.footprintName)
    return Array.isArray(result) ? result : result.footprintCircuitJson
  }

  const definition = parseFootprinterDefinition(footprint)
  if (!definition) return undefined
  // Stored TSX is source text, not executable reference geometry.
  return fp.string(definition.definition).circuitJson()
}
