import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("netlist-only builds distinguish fitted and unpopulated capacitors", async () => {
  const { circuit } = getTestFixture({
    platform: { pcbDisabled: true, schematicDisabled: true },
  })
  circuit.add(
    <board>
      <capacitor name="C1" capacitance="150uF" doNotPlace />
      <capacitor name="C2" capacitance="150uF" />
    </board>,
  )
  await circuit.renderUntilSettled()
  const parts = circuit
    .getCircuitJson()
    .filter((e) => e.type === "source_component")
  expect(parts.find((c) => c.name === "C1")).toMatchObject({
    do_not_place: true,
  })
  expect(parts.find((c) => c.name === "C2")).not.toHaveProperty("do_not_place")
})
