import { expect, test } from "bun:test"
import { getBoundsForSchematic } from "lib/utils/autorouting/getBoundsForSchematic"
import { getSchematicSheetDrawingAreaDimensions } from "lib/utils/schematic/get-circuit-json-schematic-sheet-size"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("schematic sections wrap to fit within the A4 schematic sheet drawing width", async () => {
  const { circuit } = getTestFixture()

  const sectionCapCounts = { A: 12, B: 8, C: 8, D: 4, E: 4 } as const
  const sectionEntries = Object.entries(sectionCapCounts)

  circuit.add(
    <board width="60mm" height="40mm" routingDisabled>
      <schematicsheet name="main" displayName="Main">
        {sectionEntries.map(([section]) => (
          <schematicsection name={section} displayName={`Section ${section}`} />
        ))}
      </schematicsheet>
      {sectionEntries.flatMap(([section, count], sectionIdx) => [
        <chip
          name={`U${sectionIdx + 1}`}
          footprint="soic16"
          schSheetName="main"
          schSectionName={section}
        />,
        ...Array.from({ length: count }, (_, idx) => {
          const capName = `C_${section}_${idx + 1}`
          return [
            <capacitor
              name={capName}
              capacitance="1uF"
              footprint="0603"
              schSheetName="main"
              schSectionName={section}
            />,
            <trace
              from={`.U${sectionIdx + 1} > .pin${idx + 1}`}
              to={`.${capName} > .pin1`}
            />,
            <trace from={`.${capName} > .pin2`} to="net.GND" />,
          ]
        }).flat(),
      ])}
    </board>,
  )

  await circuit.renderUntilSettled()

  const warnings = circuit.db.schematic_element_outside_sheet_warning.list()
  expect(warnings).toEqual([])

  const sheet = circuit.db.schematic_sheet.list()[0]!
  const drawingArea = getSchematicSheetDrawingAreaDimensions({
    sheetWidth: sheet.sheet_width!,
    sheetHeight: sheet.sheet_height!,
  })

  const schematicElements = [
    ...circuit.db.schematic_component.list(),
    ...circuit.db.schematic_net_label.list(),
    ...circuit.db.schematic_trace.list(),
  ]
  const bounds = getBoundsForSchematic(schematicElements as any)
  expect(bounds.maxX - bounds.minX).toBeLessThanOrEqual(drawingArea.width)
  expect(bounds.maxY - bounds.minY).toBeLessThanOrEqual(drawingArea.height)

  const centerOf = (name: string) => {
    const src = circuit.db.source_component.getWhere({ name })!
    return circuit.db.schematic_component.getWhere({
      source_component_id: src.source_component_id,
    })!.center
  }

  // Section C (U3) must wrap onto a lower row below Section A (U1) / B (U2)
  expect(centerOf("U3").y).toBeLessThan(centerOf("U1").y)
  expect(centerOf("U3").y).toBeLessThan(centerOf("U2").y)

  await expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
