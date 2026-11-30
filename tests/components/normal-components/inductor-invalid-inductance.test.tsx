import { expect, test } from "bun:test"
import { source_simple_inductor } from "circuit-json"
import { Inductor } from "lib/components/normal-components/Inductor"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("inductor rejects invalid inductance values and emits validation errors instead of NaN circuit json", async () => {
  for (const invalidInductance of [
    "not-an-inductance",
    "lijH",
    "",
    "   ",
    "10V",
    "10ohm",
    "10..5uH",
    "0uH",
    "-10uH",
    0,
    -1,
    Number.NaN,
    Number.POSITIVE_INFINITY,
  ]) {
    expect(
      () =>
        new Inductor({
          name: "L_BAD",
          footprint: "0402",
          inductance: invalidInductance,
        }),
    ).toThrow()
  }

  const { circuit } = getTestFixture()

  circuit.add(
    <board routingDisabled>
      <inductor name="L1" inductance="not-an-inductance" footprint="0402" />
      <inductor name="L2" inductance="" footprint="0402" />
      <inductor name="L3" inductance="10V" footprint="0402" />
      <inductor name="L4" inductance="0uH" footprint="0402" />
      <inductor name="L5" inductance="-10uH" footprint="0402" />
      <inductor name="L_OK1" inductance="10uH" footprint="0402" />
      <inductor name="L_OK2" inductance="0.1uh" footprint="0402" />
      <inductor name="L_OK3" inductance="100n" footprint="0402" />
      <inductor name="L_OK4" inductance="10µH" footprint="0402" />
      <inductor name="L_OK5" inductance={1e-6} footprint="0402" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const sourceInductors = circuit.db.source_component.list({
    ftype: "simple_inductor",
  })
  expect(sourceInductors.map((c) => c.name)).toEqual([
    "L_OK1",
    "L_OK2",
    "L_OK3",
    "L_OK4",
    "L_OK5",
  ])
  for (const comp of sourceInductors) {
    expect(source_simple_inductor.safeParse(comp).success).toBe(true)
  }

  const errors = circuit.db.source_failed_to_create_component_error.list()
  expect(errors.map((e) => e.component_name)).toEqual([
    "L1",
    "L2",
    "L3",
    "L4",
    "L5",
  ])
})
