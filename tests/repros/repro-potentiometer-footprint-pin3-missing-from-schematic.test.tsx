import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test.failing(
  "potentiometer with a 3-pin footprint keeps all three connections in the schematic",
  async () => {
    const { circuit } = getTestFixture()

    circuit.add(
      <board width="20mm" height="20mm" routingDisabled>
        <potentiometer
          name="RV1"
          maxResistance="10k"
          footprint="potentiometer"
        />
        <trace from=".RV1 > .pin1" to="net.VCC" />
        <trace from=".RV1 > .pin2" to="net.WIPER" />
        <trace from=".RV1 > .pin3" to="net.GND" />
      </board>,
    )

    circuit.render()

    await expect(circuit).toMatchSchematicSnapshot(import.meta.path)
    expect(circuit.db.schematic_port.list()).toHaveLength(3)
  },
)
