import { expect, test } from "bun:test"
import type { Port } from "lib/components/primitive-components/Port"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test.failing(
  "crystal on a 4-pad footprint connects X2 to pad 3, not the lid pad",
  async () => {
    const { circuit } = getTestFixture()

    circuit.add(
      <board width="20mm" height="20mm" routingDisabled>
        <crystal
          name="Y1"
          frequency="16MHz"
          loadCapacitance="18pF"
          footprint="crystal"
        />
        <trace from=".Y1 > .X1" to="net.XTAL_IN" />
        <trace from=".Y1 > .X2" to="net.XTAL_OUT" />
        <trace from=".Y1 > .pin2" to="net.GND" />
        <trace from=".Y1 > .pin4" to="net.GND" />
      </board>,
    )

    circuit.render()

    await expect(circuit).toMatchSchematicSnapshot(import.meta.path)
    const x2 = circuit.selectOne(".Y1 > .X2") as Port
    expect(circuit.db.source_port.get(x2.source_port_id!)!.name).toBe("pin3")
  },
)
