import { expect, test } from "bun:test"
import { getSchematicSheetDrawingAreaWidth } from "lib/utils/schematic/get-circuit-json-schematic-sheet-size"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("wraps schematic sections into rows that fit within the A4 sheet drawing width", async () => {
  const { circuit } = getTestFixture()

  const CAPS: Record<string, number> = { A: 12, B: 8, C: 8, D: 4, E: 4 }
  const sch = (section: string) => ({
    schSheetName: "main",
    schSectionName: section,
  })

  circuit.add(
    <board width="60mm" height="40mm" routingDisabled>
      <schematicsheet name="main" displayName="Main">
        <schematicsection name="A" displayName="Section A" />
        <schematicsection name="B" displayName="Section B" />
        <schematicsection name="C" displayName="Section C" />
        <schematicsection name="D" displayName="Section D" />
        <schematicsection name="E" displayName="Section E" />
      </schematicsheet>
      {Object.entries(CAPS).flatMap(([s, n], j) => [
        <chip
          key={`U${s}`}
          name={`U${j + 1}`}
          footprint="soic16"
          {...sch(s)}
        />,
        ...Array.from({ length: n }, (_, i) => {
          const capName = `C_${s}_${i + 1}`
          return [
            <capacitor
              key={capName}
              name={capName}
              capacitance="1uF"
              footprint="0603"
              {...sch(s)}
            />,
            <trace
              from={`.U${j + 1} > .pin${i + 1}`}
              to={`.${capName} > .pin1`}
            />,
            <trace from={`.${capName} > .pin2`} to="net.GND" />,
          ]
        }).flat(),
      ])}
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(circuit.db.schematic_element_outside_sheet_warning.list()).toEqual([])
  expect(circuit.db.schematic_sheet_styling_warning.list()).toEqual([])

  const sheet = circuit.db.schematic_sheet.list()[0]!
  const drawingWidth = getSchematicSheetDrawingAreaWidth(sheet)!

  const getChipCenter = (chipName: string) => {
    const sourceComp = circuit.db.source_component.getWhere({ name: chipName })!
    return circuit.db.schematic_component.getWhere({
      source_component_id: sourceComp.source_component_id,
    })!.center
  }

  // Section C (U3) wraps onto the second row below Sections A & B (U1, U2).
  const u1 = getChipCenter("U1")
  const u2 = getChipCenter("U2")
  const u3 = getChipCenter("U3")
  const u4 = getChipCenter("U4")
  const u5 = getChipCenter("U5")

  expect(Math.abs(u1.y - u2.y)).toBeLessThan(2)
  expect(u3.y).toBeLessThan(Math.min(u1.y, u2.y) - 4)
  expect(Math.abs(u3.y - u4.y)).toBeLessThan(2)
  expect(Math.abs(u4.y - u5.y)).toBeLessThan(2)

  const comps = circuit.db.schematic_component.list()
  const minX = Math.min(...comps.map((c) => c.center.x - c.size.width / 2))
  const maxX = Math.max(...comps.map((c) => c.center.x + c.size.width / 2))
  expect(maxX - minX).toBeLessThanOrEqual(drawingWidth)
})

test("respects explicit narrower schematic sheet width when wrapping sections", async () => {
  const { circuit } = getTestFixture()

  const CAPS: Record<string, number> = { A: 4, B: 4, C: 4 }
  const sch = (section: string) => ({
    schSheetName: "narrow",
    schSectionName: section,
  })

  circuit.add(
    <board width="60mm" height="40mm" routingDisabled>
      <schematicsheet
        name="narrow"
        displayName="Narrow"
        sheetWidth={160}
        sheetHeight={240}
      >
        <schematicsection name="A" displayName="Section A" />
        <schematicsection name="B" displayName="Section B" />
        <schematicsection name="C" displayName="Section C" />
      </schematicsheet>
      {Object.entries(CAPS).flatMap(([s, n], j) => [
        <chip key={`U${s}`} name={`U${j + 1}`} footprint="soic8" {...sch(s)} />,
        ...Array.from({ length: n }, (_, i) => {
          const capName = `C_${s}_${i + 1}`
          return [
            <capacitor
              key={capName}
              name={capName}
              capacitance="1uF"
              footprint="0603"
              {...sch(s)}
            />,
            <trace
              from={`.U${j + 1} > .pin${i + 1}`}
              to={`.${capName} > .pin1`}
            />,
            <trace from={`.${capName} > .pin2`} to="net.GND" />,
          ]
        }).flat(),
      ])}
    </board>,
  )

  await circuit.renderUntilSettled()

  const sheet = circuit.db.schematic_sheet.list()[0]!
  const drawingWidth = getSchematicSheetDrawingAreaWidth(sheet)!
  const comps = circuit.db.schematic_component.list()
  const minX = Math.min(...comps.map((c) => c.center.x - c.size.width / 2))
  const maxX = Math.max(...comps.map((c) => c.center.x + c.size.width / 2))
  expect(maxX - minX).toBeLessThanOrEqual(drawingWidth)
})
