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
    "4.7e-6V",
    "10ohm",
    "4R7",
    "4r7",
    "100R",
    "3V3",
    "4F7",
    "4u7u",
    "10..5uH",
    "10uH20",
    "0uH",
    "0u0",
    "-10uH",
    "-4u7",
    "-4.7e-6",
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
      <inductor name="L6" inductance="4R7" footprint="0402" />
      <inductor name="L_OK1" inductance="10uH" footprint="0402" />
      <inductor name="L_OK2" inductance="0.1uh" footprint="0402" />
      <inductor name="L_OK3" inductance="100n" footprint="0402" />
      <inductor name="L_OK4" inductance="10µH" footprint="0402" />
      <inductor name="L_OK5" inductance={1e-6} footprint="0402" />
      <inductor name="L_OK6" inductance="4.7e-6" footprint="0402" />
      <inductor name="L_OK7" inductance="4.7e-6H" footprint="0402" />
      <inductor name="L_OK8" inductance="4.7e-6 h" footprint="0402" />
      <inductor name="L_OK9" inductance="4u7" footprint="0402" />
      <inductor name="L_OK10" inductance="2u2" footprint="0402" />
      <inductor name="L_OK11" inductance="4u7H" footprint="0402" />
      <inductor name="L_OK12" inductance="u47" footprint="0402" />
      <inductor name="L_OK13" inductance="4H7" footprint="0402" />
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
    "L_OK6",
    "L_OK7",
    "L_OK8",
    "L_OK9",
    "L_OK10",
    "L_OK11",
    "L_OK12",
    "L_OK13",
  ])
  const inductanceByName = Object.fromEntries(
    sourceInductors.map((c) => [
      c.name,
      c.ftype === "simple_inductor" ? c.inductance : undefined,
    ]),
  )
  expect(inductanceByName.L_OK1).toBeCloseTo(10e-6, 15)
  expect(inductanceByName.L_OK2).toBeCloseTo(0.1e-6, 15)
  expect(inductanceByName.L_OK3).toBeCloseTo(100e-9, 15)
  expect(inductanceByName.L_OK4).toBeCloseTo(10e-6, 15)
  expect(inductanceByName.L_OK5).toBeCloseTo(1e-6, 15)
  expect(inductanceByName.L_OK6).toBeCloseTo(4.7e-6, 15)
  expect(inductanceByName.L_OK7).toBeCloseTo(4.7e-6, 15)
  expect(inductanceByName.L_OK8).toBeCloseTo(4.7e-6, 15)
  expect(inductanceByName.L_OK9).toBeCloseTo(4.7e-6, 15)
  expect(inductanceByName.L_OK10).toBeCloseTo(2.2e-6, 15)
  expect(inductanceByName.L_OK11).toBeCloseTo(4.7e-6, 15)
  expect(inductanceByName.L_OK12).toBeCloseTo(0.47e-6, 15)
  expect(inductanceByName.L_OK13).toBeCloseTo(4.7, 12)
  const displayByName = Object.fromEntries(
    sourceInductors.map((c) => [
      c.name,
      c.ftype === "simple_inductor" ? c.display_inductance : undefined,
    ]),
  )
  expect(displayByName.L_OK6).toBe("4.7µH")
  expect(displayByName.L_OK9).toBe("4.7µH")
  expect(displayByName.L_OK10).toBe("2.2µH")
  expect(displayByName.L_OK13).toBe("4.7H")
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
    "L6",
  ])
})
