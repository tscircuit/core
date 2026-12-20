import { expect, test } from "bun:test"
import { datasheet as ds } from "lib"
import { getTestFixture } from "../../fixtures/get-test-fixture"

test("an annotation and a wire on separate pins keep both terminals visible", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <ds.document part="U1" title="Output states" revision="A" date="2026-12-06">
      <ds.schematic alt="Two internally connected output pins">
        <chip
          name="U1"
          pinLabels={{ pin1: "OUT", pin2: "OUT", pin3: "IN" }}
          schPinArrangement={{ leftSide: [3], rightSide: [1, 2] }}
          internallyConnectedPins={[[1, 2]]}
          schCombineSameNamedPins
        />
        <trace from="U1.pin1" to="net.LOAD" />
        <ds.pinstate pin="U1.pin2" lowLabel="L" highLabel="H" />
      </ds.schematic>
    </ds.document>,
  )
  await circuit.renderUntilSettled()
  const elements = circuit.db.datasheet_block_schematic_element
    .list()
    .map((row) => row.element)
  const outputs = elements.filter(
    (r) => r.type === "schematic_port" && r.display_pin_label === "OUT",
  )
  expect(outputs).toHaveLength(2)
  expect(outputs).toContainEqual(
    expect.objectContaining({ pin_number: 1, is_connected: true }),
  )
  expect(outputs).toContainEqual(
    expect.objectContaining({ pin_number: 2, is_connected: false }),
  )
  const labels = elements.filter((r) => r.type === "schematic_text")
  expect(labels.map((r) => r.text)).toEqual(expect.arrayContaining(["L", "H"]))
})
