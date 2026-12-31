import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("rotary switch synthesises one common per pole plus one pin per position", async () => {
  const { circuit } = getTestFixture()
  circuit.pcbDisabled = true
  circuit.add(
    <board width={20} height={20}>
      <switch
        name="SW1"
        type="rotary"
        poles={4}
        positions={3}
        schX={0}
        schY={0}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  const component = circuit.db.source_component
    .list()
    .find((c) => c.name === "SW1")!
  const pins = circuit.db.source_port
    .list()
    .filter(
      (port) => port.source_component_id === component.source_component_id,
    )
    .map((port) => port.pin_number)
    .sort((a, b) => a! - b!)
  expect(pins).toEqual(Array.from({ length: 16 }, (_, i) => i + 1))

  await expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
