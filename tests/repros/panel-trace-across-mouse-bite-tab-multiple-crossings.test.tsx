import { expect, test } from "bun:test"
import { getPanelTraceDrillClearances } from "tests/fixtures/get-panel-trace-drill-clearances"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// Two panel traces cross the same tab between two boards, 2 mm apart. Every
// crossing needs drill clearance, not just the first one.
test("two panel traces crossing one mouse-bite tab both keep drill clearance", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <panel layoutMode="grid" col={2} panelizationMethod="tab-routing">
      <board name="B1" width={20} height={20}>
        <resistor
          name="R1"
          resistance="1k"
          footprint="0402"
          pcbX={6}
          pcbY={1}
        />
        <resistor
          name="R3"
          resistance="1k"
          footprint="0402"
          pcbX={6}
          pcbY={-1}
        />
      </board>
      <board name="B2" width={20} height={20}>
        <resistor
          name="R2"
          resistance="1k"
          footprint="0402"
          pcbX={-6}
          pcbY={1}
        />
        <resistor
          name="R4"
          resistance="1k"
          footprint="0402"
          pcbX={-6}
          pcbY={-1}
        />
      </board>
      <trace from=".B1 .R1 .pin2" to=".B2 .R2 .pin1" />
      <trace from=".B1 .R3 .pin2" to=".B2 .R4 .pin1" />
    </panel>,
  )
  await circuit.renderUntilSettled()

  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
  expect(getPanelTraceDrillClearances(circuit)).toMatchInlineSnapshot(`
    [
      {
        "smallestDrillGap": -0.2,
        "trace": ".B1 .R1 .pin2 to .B2 .R2 .pin1",
      },
      {
        "smallestDrillGap": -0.2,
        "trace": ".B1 .R3 .pin2 to .B2 .R4 .pin1",
      },
    ]
  `)
  expect(
    [
      ...circuit.db.pcb_trace_error.list(),
      ...circuit.db.pcb_placement_error.list(),
    ].map((error) => error.message),
  ).toMatchInlineSnapshot(`
    [
      "PCB trace .B1 .R3 .pin2 to .B2 .R4 .pin1 is too close to .B1 .R1 .pin2 to .B2 .R2 .pin1 (gap: 0.026mm)",
      "PCB trace .B1 .R3 .pin2 to .B2 .R4 .pin1 overlaps with pcb_hole "unnamed hole" (accidental contact)",
      "PCB trace .B1 .R1 .pin2 to .B2 .R2 .pin1 overlaps with pcb_hole "unnamed hole" (accidental contact)",
      "PCB trace .B1 .R1 .pin2 to .B2 .R2 .pin1 overlaps with pcb_hole "unnamed hole" (accidental contact)",
      "Trace .B1 .R3 .pin2 to .B2 .R4 .pin1 is too close to non-plated hole unnamed hole (gap: 0.190000mm, required: 0.2mm)",
      "Trace .B1 .R3 .pin2 to .B2 .R4 .pin1 is too close to non-plated hole unnamed hole (gap: 0.088677mm, required: 0.2mm)",
      "Trace .B1 .R3 .pin2 to .B2 .R4 .pin1 is too close to non-plated hole unnamed hole (gap: 0.088677mm, required: 0.2mm)",
      "Copper for .B1 .R1 .pin2 to .B2 .R2 .pin1 violates clearance to cutout unnamed cutout (measured 0.000mm, required 0.200mm)",
      "Copper for .B1 .R1 .pin2 to .B2 .R2 .pin1 violates clearance to cutout unnamed cutout (measured 0.000mm, required 0.200mm)",
    ]
  `)
})
