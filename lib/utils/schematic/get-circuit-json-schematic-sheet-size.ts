import type { SchematicSheetSize as PropsSchematicSheetSize } from "@tscircuit/props"
import {
  type SchematicSheet,
  type SchematicSheetSize as CircuitJsonSchematicSheetSize,
  schematic_sheet_size,
} from "circuit-json"

export const SCHEMATIC_UNIT_TO_MM = 10.16 / 1.1
export const SCHEMATIC_SHEET_INNER_MARGIN = 5 / SCHEMATIC_UNIT_TO_MM

export const getCircuitJsonSchematicSheetSize = (
  sheetSize: PropsSchematicSheetSize,
): CircuitJsonSchematicSheetSize =>
  schematic_sheet_size.parse(sheetSize.toLowerCase())

const SCHEMATIC_SHEET_DIMENSIONS_MM: Record<
  CircuitJsonSchematicSheetSize,
  { width: number; height: number }
> = {
  a4: { width: 297, height: 210 },
  ansi_b: { width: 431.8, height: 279.4 },
}

export const getSchematicSheetDrawingAreaSize = ({
  sheetWidth,
  sheetHeight,
}: {
  sheetWidth: number
  sheetHeight: number
}): { width: number; height: number } => ({
  width: Math.max(
    0,
    sheetWidth / SCHEMATIC_UNIT_TO_MM - SCHEMATIC_SHEET_INNER_MARGIN * 2,
  ),
  height: Math.max(
    0,
    sheetHeight / SCHEMATIC_UNIT_TO_MM - SCHEMATIC_SHEET_INNER_MARGIN * 2,
  ),
})

export const getSchematicSheetDrawingAreaWidth = (
  schematicSheet?: Pick<SchematicSheet, "sheet_size" | "sheet_width"> | null,
): number | undefined => {
  if (!schematicSheet) return undefined
  const sheetWidth =
    schematicSheet.sheet_width ??
    (schematicSheet.sheet_size
      ? SCHEMATIC_SHEET_DIMENSIONS_MM[schematicSheet.sheet_size]?.width
      : undefined)
  if (sheetWidth === undefined) return undefined
  return Math.max(
    0,
    sheetWidth / SCHEMATIC_UNIT_TO_MM - SCHEMATIC_SHEET_INNER_MARGIN * 2,
  )
}

export const resolveCircuitJsonSchematicSheetProperties = ({
  sheetSize,
  sheetWidth,
  sheetHeight,
}: {
  sheetSize: PropsSchematicSheetSize
  sheetWidth?: number
  sheetHeight?: number
}): {
  sheetSize: CircuitJsonSchematicSheetSize
  sheetWidth: number
  sheetHeight: number
} => {
  const circuitJsonSheetSize = getCircuitJsonSchematicSheetSize(sheetSize)
  const defaultDimensions = SCHEMATIC_SHEET_DIMENSIONS_MM[circuitJsonSheetSize]

  return {
    sheetSize: circuitJsonSheetSize,
    sheetWidth: sheetWidth ?? defaultDimensions.width,
    sheetHeight: sheetHeight ?? defaultDimensions.height,
  }
}
