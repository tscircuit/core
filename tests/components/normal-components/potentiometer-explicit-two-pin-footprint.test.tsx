import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("potentiometer with pinVariant two_pin keeps the 2-pin symbol on a 3-pin footprint", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <potentiometer
        name="RV1"
        maxResistance="10k"
        footprint="potentiometer"
        pinVariant="two_pin"
      />
      <trace from=".RV1 > .pin1" to="net.VCC" />
      <trace from=".RV1 > .pin2" to="net.LED" />
    </board>,
  )

  circuit.render()

  await expect(circuit).toMatchSchematicSnapshot(import.meta.path)
  expect(circuit.db.schematic_port.list()).toHaveLength(2)
})
