import { expect, test } from "bun:test"
import { getPanelTraceDrillClearances } from "tests/fixtures/get-panel-trace-drill-clearances"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// The pads are on valid, separate tall boards. The trace crosses their facing
// edges at less than 11.5 degrees, so a clamped sine understates its corridor.
test("a shallow-angle panel trace keeps mouse-bite drill clearance", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <panel layoutMode="grid" col={2} panelizationMethod="tab-routing">
      <board name="B1" width={12} height={100}>
        <resistor
          name="R1"
          resistance="1k"
          footprint="0402"
          pcbX={4.7}
          pcbY={-8}
        />
      </board>
      <board name="B2" width={12} height={100}>
        <resistor
          name="R2"
          resistance="1k"
          footprint="0402"
          pcbX={-4.7}
          pcbY={32}
        />
      </board>
      <trace from=".B1 .R1 .pin2" to=".B2 .R2 .pin1" />
    </panel>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_placement_error.list()).toEqual([])
  expect(circuit.db.pcb_trace_error.list()).toEqual([])
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(getPanelTraceDrillClearances(circuit)).toMatchInlineSnapshot(`
    [
      {
        "smallestDrillGap": 0.2,
        "trace": ".B1 .R1 .pin2 to .B2 .R2 .pin1",
      },
    ]
  `)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
}, 120_000)
