import { expect, test } from "bun:test"
import { getPanelTraceDrillClearances } from "tests/fixtures/get-panel-trace-drill-clearances"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// A panel trace crosses the tab between two boards at 45 degrees. Its drill
// clearance must hold perpendicular to the trace, not just along the edge.
test("a 45 degree panel trace across a mouse-bite tab keeps drill clearance", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <panel layoutMode="grid" col={2} panelizationMethod="tab-routing">
      <board name="B1" width={12} height={12}>
        <resistor
          name="R1"
          resistance="1k"
          footprint="0402"
          pcbX={4}
          pcbY={-3}
        />
      </board>
      <board name="B2" width={12} height={12}>
        <resistor
          name="R2"
          resistance="1k"
          footprint="0402"
          pcbX={-4}
          pcbY={3}
        />
      </board>
      <trace from=".B1 .R1 .pin2" to=".B2 .R2 .pin1" />
    </panel>,
  )
  await circuit.renderUntilSettled()

  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
  expect(getPanelTraceDrillClearances(circuit)).toMatchInlineSnapshot(`
    [
      {
        "smallestDrillGap": -0.112,
        "trace": ".B1 .R1 .pin2 to .B2 .R2 .pin1",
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
      "Trace .B1 .R1 .pin2 to .B2 .R2 .pin1 is too close to non-plated hole unnamed hole (gap: 0.142515mm, required: 0.2mm)",
      "Trace .B1 .R1 .pin2 to .B2 .R2 .pin1 is too close to non-plated hole unnamed hole (gap: 0.190000mm, required: 0.2mm)",
      "Trace .B1 .R1 .pin2 to .B2 .R2 .pin1 is too close to non-plated hole unnamed hole (gap: 0.190000mm, required: 0.2mm)",
      "Trace .B1 .R1 .pin2 to .B2 .R2 .pin1 is too close to non-plated hole unnamed hole (gap: 0.190000mm, required: 0.2mm)",
      "Copper for .B1 .R1 .pin2 to .B2 .R2 .pin1 violates clearance to cutout unnamed cutout (measured 0.050mm, required 0.200mm)",
      "Copper for .B1 .R1 .pin2 to .B2 .R2 .pin1 violates clearance to cutout unnamed cutout (measured 0.050mm, required 0.200mm)",
    ]
  `)
})
