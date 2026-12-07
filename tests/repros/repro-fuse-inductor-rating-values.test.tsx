import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// Fuse and Inductor call parseAndConvertSiUnit directly on their rating props,
// outside prop validation, and keep only `.value`. A typo or a wrong unit is
// silently turned into a different number with no error.
test("malformed fuse and inductor rating values are silently accepted", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="40mm" height="30mm" routeRemaining={false}>
      <fuse
        name="F1"
        currentRating="500mA"
        voltageRating="32V"
        footprint="0603"
        pcbX={-15}
      />
      <fuse
        name="F2"
        currentRating="5kk"
        voltageRating="32V"
        footprint="0603"
        pcbX={-10}
      />
      <fuse
        name="F3"
        currentRating="2V"
        voltageRating="32kkV"
        footprint="0603"
        pcbX={-5}
      />
      <inductor
        name="L1"
        inductance="10uH"
        maxCurrentRating="2A"
        footprint="0603"
        pcbX={5}
      />
      <inductor
        name="L2"
        inductance="10uH"
        maxCurrentRating="2kkA"
        footprint="0603"
        pcbX={10}
      />
      <inductor
        name="L3"
        inductance="10uH"
        maxCurrentRating="1.5V"
        footprint="0603"
        pcbX={15}
      />
    </board>,
  )

  circuit.render()

  const byName = (name: string) =>
    circuit.db.source_component.list().find((c) => c.name === name) as any

  // Controls: correct values parse as expected
  expect(byName("F1").current_rating_amps).toBe(0.5)
  expect(byName("F1").voltage_rating_volts).toBe(32)
  expect(byName("L1").max_current_rating).toBe(2)

  // Leftover "k" is dropped and only the number is kept: 5 A. Should fail.
  expect(byName("F2").current_rating_amps).toBe(5)

  // A voltage given as a current rating is kept as 2 A. Should fail.
  expect(byName("F3").current_rating_amps).toBe(2)
  // Stacked prefixes are multiplied: k * kV = 32 MV. Should fail.
  expect(byName("F3").voltage_rating_volts).toBe(32_000_000)

  // k * kA = 2 MA. Should fail.
  expect(byName("L2").max_current_rating).toBe(2_000_000)
  // A voltage given as a current rating is kept as 1.5 A. Should fail.
  expect(byName("L3").max_current_rating).toBe(1.5)

  // No error elements are produced for any of the malformed values
  const errors = circuit
    .getCircuitJson()
    .filter((el) => el.type.endsWith("_error"))
  expect(errors).toEqual([])
})
