import { describe, expect, test } from "bun:test"
import { computeSchematicSectionLayoutUsingRows } from "lib/components/primitive-components/Group/computeSchematicSectionLayoutUsingRows"
import {
  SCHEMATIC_SHEET_INNER_MARGIN,
  SCHEMATIC_UNIT_TO_MM,
  getSchematicSheetDrawingAreaSize,
  getSchematicSheetDrawingAreaWidth,
} from "lib/utils/schematic/get-circuit-json-schematic-sheet-size"

describe("getSchematicSheetDrawingAreaWidth", () => {
  test("computes usable drawing area width for A4 and ANSI_B sheets", () => {
    const a4Size = getSchematicSheetDrawingAreaSize({
      sheetWidth: 297,
      sheetHeight: 210,
    })
    expect(a4Size.width).toBeCloseTo(
      297 / SCHEMATIC_UNIT_TO_MM - SCHEMATIC_SHEET_INNER_MARGIN * 2,
      6,
    )
    expect(a4Size.height).toBeCloseTo(
      210 / SCHEMATIC_UNIT_TO_MM - SCHEMATIC_SHEET_INNER_MARGIN * 2,
      6,
    )
    expect(a4Size.width).toBeCloseTo(31.0728, 3)
    expect(a4Size.height).toBeCloseTo(21.6535, 3)

    expect(
      getSchematicSheetDrawingAreaWidth({
        sheet_size: "a4",
        sheet_width: 297,
      }),
    ).toBeCloseTo(a4Size.width, 6)

    expect(
      getSchematicSheetDrawingAreaWidth({
        sheet_size: "ansi_b",
      }),
    ).toBeCloseTo(
      431.8 / SCHEMATIC_UNIT_TO_MM - SCHEMATIC_SHEET_INNER_MARGIN * 2,
      6,
    )

    expect(
      getSchematicSheetDrawingAreaWidth({
        sheet_width: 180,
      }),
    ).toBeCloseTo(
      180 / SCHEMATIC_UNIT_TO_MM - SCHEMATIC_SHEET_INNER_MARGIN * 2,
      6,
    )

    expect(getSchematicSheetDrawingAreaWidth(undefined)).toBeUndefined()
  })
})

describe("computeSchematicSectionLayoutUsingRows", () => {
  const fiveWideSections = [
    { sectionName: "A", size: { x: 11, y: 6 } },
    { sectionName: "B", size: { x: 8, y: 5 } },
    { sectionName: "C", size: { x: 8, y: 5 } },
    { sectionName: "D", size: { x: 5, y: 4 } },
    { sectionName: "E", size: { x: 5, y: 4 } },
  ]

  test("preserves area-based row wrapping when maxRowWidth is omitted", () => {
    const placements = computeSchematicSectionLayoutUsingRows({
      sectionBlocks: fiveWideSections,
      groupSchPositionBeforeLayout: { x: 0, y: 0 },
    })

    // Without maxRowWidth, targetRowWidth = sqrt(totalArea) * 2 ≈ 42.38,
    // so A + B + C (padded widths 14 + 1 + 11 + 1 + 11 = 38) stay on row 1.
    expect(placements.get("A")!.y).toBeCloseTo(placements.get("B")!.y, 6)
    expect(placements.get("B")!.y).toBeCloseTo(placements.get("C")!.y, 6)
    expect(placements.get("D")!.y).toBeLessThan(placements.get("A")!.y)
  })

  test("wraps rows within maxRowWidth when sheet drawing width is narrower than area target", () => {
    const a4DrawingWidth = getSchematicSheetDrawingAreaWidth({
      sheet_size: "a4",
      sheet_width: 297,
    })!
    const placements = computeSchematicSectionLayoutUsingRows({
      sectionBlocks: fiveWideSections,
      groupSchPositionBeforeLayout: { x: 0, y: 0 },
      maxRowWidth: a4DrawingWidth,
    })

    // A + B padded width = 14 + 1 + 11 = 26 <= 31.07, while adding C gives 38 > 31.07,
    // so C wraps onto row 2 alongside D and E (11 + 1 + 8 + 1 + 8 = 29 <= 31.07).
    expect(placements.get("A")!.y).toBeCloseTo(placements.get("B")!.y, 6)
    expect(placements.get("C")!.y).toBeLessThan(placements.get("A")!.y)
    expect(placements.get("D")!.y).toBeCloseTo(placements.get("C")!.y, 6)
    expect(placements.get("E")!.y).toBeCloseTo(placements.get("C")!.y, 6)

    // Verify no multi-section row exceeds maxRowWidth.
    const row1MinX = placements.get("A")!.x - 14 / 2
    const row1MaxX = placements.get("B")!.x + 11 / 2
    const row2MinX = placements.get("C")!.x - 11 / 2
    const row2MaxX = placements.get("E")!.x + 8 / 2
    expect(row1MaxX - row1MinX).toBeLessThanOrEqual(a4DrawingWidth)
    expect(row2MaxX - row2MinX).toBeLessThanOrEqual(a4DrawingWidth)
  })

  test("does not stretch compact layouts when maxRowWidth is larger than area target", () => {
    const compactSections = [
      { sectionName: "S1", size: { x: 2, y: 2 } },
      { sectionName: "S2", size: { x: 2, y: 2 } },
      { sectionName: "S3", size: { x: 2, y: 2 } },
      { sectionName: "S4", size: { x: 2, y: 2 } },
    ]
    const withoutCap = computeSchematicSectionLayoutUsingRows({
      sectionBlocks: compactSections,
      groupSchPositionBeforeLayout: { x: 0, y: 0 },
    })
    const withLargeCap = computeSchematicSectionLayoutUsingRows({
      sectionBlocks: compactSections,
      groupSchPositionBeforeLayout: { x: 0, y: 0 },
      maxRowWidth: 45,
    })

    expect(withLargeCap).toEqual(withoutCap)
  })

  test("places an individually oversized section on its own row without empty rows", () => {
    const placements = computeSchematicSectionLayoutUsingRows({
      sectionBlocks: [
        { sectionName: "HUGE", size: { x: 35, y: 4 } },
        { sectionName: "SMALL", size: { x: 4, y: 4 } },
      ],
      groupSchPositionBeforeLayout: { x: 0, y: 0 },
      maxRowWidth: 31,
    })

    expect(placements.get("HUGE")!.x).toBeCloseTo(0, 6)
    expect(placements.get("HUGE")!.y).toBeCloseTo(-3.5, 6)
    expect(placements.get("SMALL")!.x).toBeCloseTo(0, 6)
    expect(placements.get("SMALL")!.y).toBeLessThan(placements.get("HUGE")!.y)
  })
})
