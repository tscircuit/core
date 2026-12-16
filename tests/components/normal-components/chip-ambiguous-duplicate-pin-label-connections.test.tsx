import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("connections reject an ambiguous duplicate pin label", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={10} height={10} routingDisabled>
      <chip
        name="U1"
        footprint="soic16"
        pinLabels={{ pin4: "GND", pin8: "GND", pin16: "GND" }}
        connections={{ GND: "net.GND" }}
      />
    </board>,
  )
  await expect(circuit.renderUntilSettled()).rejects.toThrow(
    'Ambiguous port ".U1 > .GND"; use a pin number: U1.pin4, U1.pin8, U1.pin16.',
  )
})
