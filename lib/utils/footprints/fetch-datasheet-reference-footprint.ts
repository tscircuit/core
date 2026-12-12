import { fp } from "@tscircuit/footprinter"
import {
  type PartsEngine,
  type PlatformConfig,
  supplierProps,
} from "@tscircuit/props"
import { parseLibraryFootprintRef } from "lib/components/base-components/NormalComponent/utils/parseLibraryFootprintRef"
import { parseFootprinterDefinition } from "./parse-footprinter-definition"

export type DatasheetPartsEngine = PartsEngine & {
  fetchDatasheetInformation?: (request: {
    manufacturerPartNumber: string
    platformFetch?: PlatformConfig["platformFetch"]
  }) => Promise<
    | {
        chipName: string
        footprinterString?: string | null
      }
    | undefined
  >
}

type DatasheetFootprintRequest = {
  manufacturerPartNumber: string
  partsEngine: DatasheetPartsEngine
  platform?: PlatformConfig
}

/** Resolve the catalog reference without reading supplier geometry again. */
const resolveReferenceFootprint = async (
  footprint: string,
  platform?: PlatformConfig,
) => {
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
    const { footprintCircuitJson } = await resolver(libraryRef.footprintName)
    return footprintCircuitJson
  }

  const definition = parseFootprinterDefinition(footprint)
  if (!definition) return undefined
  // Stored TSX is source text, not executable reference geometry.
  return fp.string(definition.definition).circuitJson()
}

const loadDatasheetReferenceFootprint = async ({
  manufacturerPartNumber,
  partsEngine,
  platform,
}: DatasheetFootprintRequest) => {
  const datasheet = await partsEngine.fetchDatasheetInformation?.({
    manufacturerPartNumber,
    platformFetch: platform?.platformFetch,
  })
  if (
    !datasheet?.footprinterString ||
    datasheet.chipName.trim().toLowerCase() !==
      manufacturerPartNumber.trim().toLowerCase()
  )
    return undefined
  return resolveReferenceFootprint(datasheet.footprinterString, platform)
}

/** Bound optional reference resolution, including external footprint libraries. */
export const fetchDatasheetReferenceFootprint = async (
  request: DatasheetFootprintRequest,
) => {
  let timeout: ReturnType<typeof setTimeout> | undefined
  try {
    return await Promise.race([
      loadDatasheetReferenceFootprint(request),
      new Promise<undefined>((resolve) => {
        timeout = setTimeout(() => resolve(undefined), 5_000)
      }),
    ])
  } finally {
    clearTimeout(timeout)
  }
}
