import { expect, test } from "bun:test"
import { computeSchematicSectionLayoutUsingRows } from "lib/components/primitive-components/Group/computeSchematicSectionLayoutUsingRows"

test("wraps schematic sections when maxRowWidth is narrower than sqrt(totalArea) * 2", () => {
  const sectionBlocks = [
    { sectionName: "A", size: { x: 14, y: 5 } },
    { sectionName: "B", size: { x: 4, y: 5 } },
    { sectionName: "C", size: { x: 6, y: 5 } },
    { sectionName: "D", size: { x: 5, y: 3.5 } },
    { sectionName: "E", size: { x: 5, y: 3.5 } },
  ]

  // Without maxRowWidth, sqrt(totalArea) * 2 (~38.3) fits A + B + C on row 1 (padded width ~35)
  const unconstrained = computeSchematicSectionLayoutUsingRows({
    sectionBlocks,
    groupSchPositionBeforeLayout: { x: 0, y: 0 },
  })
  expect(unconstrained.get("C")!.y).toBe(unconstrained.get("A")!.y)

  // With A4 drawing width (~31.07), A + B (~25) fits on row 1, so C wraps to row 2
  const sheetConstrained = computeSchematicSectionLayoutUsingRows({
    sectionBlocks,
    groupSchPositionBeforeLayout: { x: 0, y: 0 },
    maxRowWidth: 31.07,
  })
  expect(sheetConstrained.get("B")!.y).toBe(sheetConstrained.get("A")!.y)
  expect(sheetConstrained.get("C")!.y).toBeLessThan(
    sheetConstrained.get("A")!.y,
  )
  expect(sheetConstrained.get("D")!.y).toBe(sheetConstrained.get("C")!.y)
  expect(sheetConstrained.get("E")!.y).toBe(sheetConstrained.get("C")!.y)
})

test("preserves heuristic row wrapping when maxRowWidth exceeds sqrt(totalArea) * 2", () => {
  const sectionBlocks = [
    { sectionName: "A", size: { x: 4, y: 4 } },
    { sectionName: "B", size: { x: 4, y: 4 } },
    { sectionName: "C", size: { x: 4, y: 4 } },
    { sectionName: "D", size: { x: 4, y: 4 } },
  ]

  const withoutMax = computeSchematicSectionLayoutUsingRows({
    sectionBlocks,
    groupSchPositionBeforeLayout: { x: 0, y: 0 },
  })
  const withLargeMax = computeSchematicSectionLayoutUsingRows({
    sectionBlocks,
    groupSchPositionBeforeLayout: { x: 0, y: 0 },
    maxRowWidth: 100,
  })

  expect(withLargeMax).toEqual(withoutMax)
})
