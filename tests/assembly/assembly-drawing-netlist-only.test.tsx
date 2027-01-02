import { expect, test } from "bun:test"
import { assembly } from "lib"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("dimensioned CAD views do not prevent a netlist-only check", async () => {
  const { circuit } = getTestFixture({ platform: { pcbDisabled: true } })
  circuit.add(
    <assembly.device>
      <board name="carrier" width={40} height={25}>
        <capacitor name="C1" capacitance="150uF" footprint="0805" />
      </board>
      <assembly.drawing.page size="iso_a4">
        <assembly.drawing.partview
          name="plan"
          partRef=".carrier"
          direction="z+"
          width={65}
          height={50}
        >
          <assembly.drawing.dimension widthOfView />
        </assembly.drawing.partview>
      </assembly.drawing.page>
    </assembly.device>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.source_component.list({ name: "C1" })).toHaveLength(1)
  expect(circuit.db.drawing_dimension_line.list()).toHaveLength(0)
  expect(circuit.db.drawing_part_view.list()).toHaveLength(0)
})
