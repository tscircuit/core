import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("internallyConnectedPins referencing a missing port throws an internal core error", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="20mm">
      <chip
        name="U1"
        footprint="soic8"
        internallyConnectedPins={[
          [1, 2],
          [3, 9],
        ]}
      />
    </board>,
  )

  await expect(circuit.renderUntilSettled()).rejects.toThrow(
    'There was an issue finding the port "pin9" inside of a Chip component with name: "U1". This is a bug in @tscircuit/core',
  )
})
