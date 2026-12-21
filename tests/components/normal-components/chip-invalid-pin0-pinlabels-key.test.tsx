import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("chip with pin0 in pinLabels fails with a clear error", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="20mm">
      <chip name="U1" pinLabels={{ pin0: "Z", pin1: "A" }} />
    </board>,
  )

  await circuit.renderUntilSettled()

  const circuitJson = circuit.getCircuitJson()
  const errors = circuitJson.filter(
    (el) => el.type === "source_failed_to_create_component_error",
  )

  expect(errors).toHaveLength(1)
  expect(errors[0].message).toContain(
    'Could not create chip "U1". Invalid props for chip "U1": pinLabels (Invalid pinLabels key "pin0". Expected "pin${number}" (e.g. pin1, pin2) or a physical ball name (e.g. A1).)',
  )
  const sourcePorts = circuitJson.filter((el) => el.type === "source_port")
  expect(sourcePorts).toHaveLength(0)
})
