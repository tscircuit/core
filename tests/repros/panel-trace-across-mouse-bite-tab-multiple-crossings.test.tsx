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
      "Trace .B1 .R3 .pin2 to .B2 .R4 .pin1 is too close to non-plated hole unnamed hole (gap: 0.108826mm, required: 0.2mm)",
      "Trace .B1 .R3 .pin2 to .B2 .R4 .pin1 is too close to non-plated hole unnamed hole (gap: 0.191174mm, required: 0.2mm)",
      "Trace .B1 .R3 .pin2 to .B2 .R4 .pin1 is too close to non-plated hole unnamed hole (gap: 0.108826mm, required: 0.2mm)",
      "Trace .B1 .R3 .pin2 to .B2 .R4 .pin1 is too close to non-plated hole unnamed hole (gap: 0.191174mm, required: 0.2mm)",
      "Trace .B1 .R1 .pin2 to .B2 .R2 .pin1 is too close to non-plated hole unnamed hole (gap: 0.102769mm, required: 0.2mm)",
      "Trace .B1 .R1 .pin2 to .B2 .R2 .pin1 is too close to non-plated hole unnamed hole (gap: 0.197231mm, required: 0.2mm)",
      "Trace .B1 .R1 .pin2 to .B2 .R2 .pin1 is too close to non-plated hole unnamed hole (gap: 0.102769mm, required: 0.2mm)",
      "Trace .B1 .R1 .pin2 to .B2 .R2 .pin1 is too close to non-plated hole unnamed hole (gap: 0.197231mm, required: 0.2mm)",
    ]
  `)
})
