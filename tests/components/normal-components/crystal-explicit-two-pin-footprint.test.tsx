import { expect, test } from "bun:test"
import type { Port } from "lib/components/primitive-components/Port"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("crystal with pinVariant two_pin keeps X2 on pin2 on a 4-pad footprint", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <crystal
        name="Y1"
        frequency="16MHz"
        loadCapacitance="18pF"
        footprint="crystal"
        pinVariant="two_pin"
      />
      <trace from=".Y1 > .X1" to="net.XTAL_IN" />
      <trace from=".Y1 > .X2" to="net.XTAL_OUT" />
    </board>,
  )

  circuit.render()

  await expect(circuit).toMatchSchematicSnapshot(import.meta.path)
  const x2 = circuit.selectOne(".Y1 > .X2") as Port
  expect(circuit.db.source_port.get(x2.source_port_id!)!.name).toBe("pin2")
})
