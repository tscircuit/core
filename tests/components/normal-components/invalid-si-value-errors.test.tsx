import { expect, test } from "bun:test"
import type { SourceSimpleResistor } from "circuit-json"
import { Resistor } from "lib/components/normal-components/Resistor"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("malformed passive SI strings emit clean component creation errors without emitting NaN or truncated values", async () => {
  expect(
    () =>
      new Resistor({
        name: "R_DIRECT",
        resistance: "10kk",
        footprint: "0402",
      }),
  ).toThrow(/Invalid props for resistor "R_DIRECT": resistance/)

  const { circuit } = getTestFixture()

  circuit.add(
    <board routingDisabled>
      <resistor name="R_ABC" resistance="abc" footprint="0402" />
      <resistor name="R_DOUBLE_PREFIX" resistance="10kk" footprint="0402" />
      <resistor name="R_TRAILING_DASH" resistance="10k-" footprint="0402" />
      <resistor name="R_DOUBLE_UNIT" resistance="10kΩΩ" footprint="0402" />
      <capacitor name="C_WRONG_UNIT" capacitance="10kΩ" footprint="0402" />
      <inductor name="L_OHM_RADIX" inductance="4R7" footprint="0402" />
      <resistor name="R_VALID" resistance="4k7" footprint="0402" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const sourceComponents = circuit.db.source_component.list()
  expect(sourceComponents).toHaveLength(1)

  const validResistor = sourceComponents[0] as SourceSimpleResistor
  expect(validResistor.name).toBe("R_VALID")
  expect(validResistor.resistance).toBe(4700)

  const errors = circuit.db.source_failed_to_create_component_error.list()
  expect(errors.map((err) => err.component_name)).toEqual([
    "R_ABC",
    "R_DOUBLE_PREFIX",
    "R_TRAILING_DASH",
    "R_DOUBLE_UNIT",
    "C_WRONG_UNIT",
    "L_OHM_RADIX",
  ])
  expect(errors[0]?.message).toContain('Could not create resistor "R_ABC"')
  expect(errors[0]?.message).not.toContain("source_component_")
  expect(errors[1]?.message).toContain('"10kk"')
  expect(errors[2]?.message).toContain('"10k-"')
  expect(errors[3]?.message).toContain('"10kΩΩ"')
  expect(errors[4]?.message).toContain('"10kΩ"')
  expect(errors[5]?.message).toContain('"4R7"')
})
