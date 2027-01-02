import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("Resonator marks only two-pin no_ground variants as having interchangeable pins", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="10mm" routingDisabled>
      <resonator name="K_DEFAULT" frequency="8MHz" loadCapacitance="15pF" />
      <resonator
        name="K_NO_GND"
        frequency="8MHz"
        loadCapacitance="15pF"
        pinVariant="no_ground"
        schX={4}
      />
      <resonator
        name="K_GND"
        frequency="16MHz"
        loadCapacitance="22pF"
        pinVariant="ground_pin"
        schY={-4}
      />
      <resonator
        name="K_TWO_GND"
        frequency="32MHz"
        loadCapacitance="18pF"
        pinVariant="two_ground_pins"
        schX={4}
        schY={-4}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const getResonator = (name: string) =>
    circuit.db.source_component
      .list()
      .find((c) => c.ftype === "simple_resonator" && c.name === name)

  expect(getResonator("K_DEFAULT")?.are_pins_interchangeable).toBe(true)
  expect(getResonator("K_NO_GND")?.are_pins_interchangeable).toBe(true)
  expect(getResonator("K_GND")?.are_pins_interchangeable).toBe(false)
  expect(getResonator("K_TWO_GND")?.are_pins_interchangeable).toBe(false)
})
