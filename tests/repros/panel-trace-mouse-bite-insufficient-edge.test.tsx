import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a shallow crossing cannot move mouse-bite drills beyond a shorter board edge", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <panel layoutMode="grid" col={2} panelizationMethod="tab-routing">
      <board name="B1" width={12} height={100}>
        <resistor
          name="R1"
          resistance="1k"
          footprint="0402"
          pcbX={4.7}
          pcbY={-40}
        />
      </board>
      <board name="B2" width={12} height={12}>
        <resistor
          name="R2"
          resistance="1k"
          footprint="0402"
          pcbX={-4.7}
          pcbY={5}
        />
      </board>
      <trace from=".B1 .R1 .pin2" to=".B2 .R2 .pin1" />
    </panel>,
  )
  await expect(circuit.renderUntilSettled()).rejects.toThrow(
    "clearance needs more room",
  )
})
