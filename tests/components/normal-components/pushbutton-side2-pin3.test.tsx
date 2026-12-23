import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// pins 1-2 are side1 and pins 3-4 are side2, so pin1 + pin3 spans the switch
test("pushbutton draws a pin3 connection on its second terminal", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="12mm" routingDisabled>
      <pushbutton name="SW1" footprint="pushbutton" schX={0} />
      <resistor
        name="R1"
        resistance="10k"
        footprint="0402"
        pcbX={-7}
        schX={-3}
      />
      <resistor name="R2" resistance="10k" footprint="0402" pcbX={7} schX={3} />
      <trace from=".SW1 > .pin1" to=".R1 > .pin2" />
      <trace from=".SW1 > .pin3" to=".R2 > .pin1" />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(circuit.db.schematic_trace.list()).toHaveLength(2)
  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
