import { expect, test } from "bun:test"
import { Crystal } from "lib/components/normal-components/Crystal"
import { Resistor } from "lib/components/normal-components/Resistor"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("repro6084: resistor rejects stacked SI prefixes, leftover unit text, wrong units, and invalid numbers", () => {
  const invalidValues: Array<string | number> = [
    "10kkΩ",
    "1kMΩ",
    "10kΩΩ",
    "10k-",
    "10kk",
    "1megkΩ",
    "4k7k",
    "4k7ΩΩ",
    "1k2V",
    "10k 1%",
    "10V",
    "10F",
    "10H",
    "10Hz",
    "10A",
    "10k Ω",
    "abc",
    "",
    "   ",
    "-10k",
    "-1",
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
  ]

  for (const resistance of invalidValues) {
    expect(() => new Resistor({ name: "R_BAD", resistance })).toThrow(
      /resistance/,
    )
  }
})

test("repro6084: crystal rejects stacked SI prefixes, leftover unit text, wrong units, and non-positive values", () => {
  const invalidFrequencies: Array<string | number> = [
    "1kMHz",
    "16MHz--",
    "16MHzHz",
    "16MM",
    "16MHz 1%",
    "16V",
    "16pF",
    "0Hz",
    0,
    "-16MHz",
    "",
    Number.NaN,
    Number.POSITIVE_INFINITY,
  ]

  for (const frequency of invalidFrequencies) {
    expect(
      () => new Crystal({ name: "X_BAD", frequency, loadCapacitance: "18pF" }),
    ).toThrow(/frequency/)
  }

  const invalidLoadCaps: Array<string | number> = [
    "1kM",
    "18ppF",
    "18pFF",
    "18pF-",
    "1megpF",
    "18V",
    "18Hz",
    "18ohm",
    "-18pF",
    "",
    Number.NaN,
    Number.POSITIVE_INFINITY,
  ]

  for (const loadCapacitance of invalidLoadCaps) {
    expect(
      () => new Crystal({ name: "X_BAD", frequency: "16MHz", loadCapacitance }),
    ).toThrow(/loadCapacitance/)
  }

  expect(
    () =>
      new Crystal({
        name: "X_ZERO_CAP",
        frequency: "48MHz",
        loadCapacitance: 0,
      }),
  ).not.toThrow()

  // Lowercase "f" is consistently femto (1e-15) across suffix and RKM forms,
  // while uppercase "F" is the RKM base unit (1 F).
  const parseLoadCap = (loadCapacitance: string) =>
    new Crystal({
      name: "X_CAP",
      frequency: "16MHz",
      loadCapacitance,
    })._parsedProps.loadCapacitance
  expect(parseLoadCap("5f")).toBeCloseTo(5e-15, 21)
  expect(parseLoadCap("10f")).toBeCloseTo(1e-14, 20)
  expect(parseLoadCap("f5")).toBeCloseTo(0.5e-15, 21)
  expect(parseLoadCap("F5")).toBeCloseTo(0.5, 6)
  expect(parseLoadCap("18pf")).toBeCloseTo(18e-12, 18)
})

test("repro6084: board emits source_failed_to_create_component_error for invalid values without breaking valid siblings", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="40mm" height="30mm" routingDisabled>
      <resistor
        name="R_STACK"
        resistance="10kkΩ"
        footprint="0402"
        pcbX={-15}
        pcbY={10}
      />
      <resistor
        name="R_KM"
        resistance="1kMΩ"
        footprint="0402"
        pcbX={-10}
        pcbY={10}
      />
      <resistor
        name="R_DUP_OHM"
        resistance="10kΩΩ"
        footprint="0402"
        pcbX={-5}
        pcbY={10}
      />
      <resistor
        name="R_DASH"
        resistance="10k-"
        footprint="0402"
        pcbX={0}
        pcbY={10}
      />
      <resistor
        name="R_DUP_K"
        resistance="10kk"
        footprint="0402"
        pcbX={5}
        pcbY={10}
      />
      <resistor
        name="R_OK"
        resistance="10kΩ"
        footprint="0402"
        pcbX={10}
        pcbY={10}
      />
      <resistor
        name="R_RKM"
        resistance="4k7"
        footprint="0402"
        pcbX={15}
        pcbY={10}
      />
      <resistor
        name="R_RKM_OHM"
        resistance="1R5"
        footprint="0402"
        pcbX={-15}
        pcbY={0}
      />
      <resistor
        name="R_RKM_LEAD"
        resistance="R47"
        footprint="0402"
        pcbX={-10}
        pcbY={0}
      />
      <resistor
        name="R_ZERO"
        resistance="0"
        footprint="0402"
        pcbX={-5}
        pcbY={0}
      />
      <resistor
        name="R_ZERO_OHM"
        resistance="0ohm"
        footprint="0402"
        pcbX={0}
        pcbY={0}
      />
      <resistor
        name="R_SPICE_MEG"
        resistance="10meg"
        footprint="0402"
        pcbX={5}
        pcbY={0}
      />
      <resistor
        name="R_MILLIOHM"
        resistance="50mΩ"
        footprint="0402"
        pcbX={10}
        pcbY={0}
      />
      <resistor
        name="R_UNIT_R"
        resistance="100R"
        footprint="0402"
        pcbX={15}
        pcbY={0}
      />
      <crystal
        name="X_BAD_FREQ"
        frequency="1kMHz"
        loadCapacitance="18pF"
        footprint="hc49"
        pcbX={-10}
        pcbY={-10}
      />
      <crystal
        name="X_BAD_CAP"
        frequency="16MHz"
        loadCapacitance="18ppF"
        footprint="hc49"
        pcbX={0}
        pcbY={-10}
      />
      <crystal
        name="X_OK"
        frequency="16MHz"
        loadCapacitance="18pF"
        footprint="hc49"
        pcbX={10}
        pcbY={-10}
      />
    </board>,
  )

  await circuit.renderUntilSettled()
  const json = circuit.getCircuitJson()

  const creationErrors = json.filter(
    (e) => e.type === "source_failed_to_create_component_error",
  )
  expect(creationErrors.map((e) => e.component_name).sort()).toEqual([
    "R_DASH",
    "R_DUP_K",
    "R_DUP_OHM",
    "R_KM",
    "R_STACK",
    "X_BAD_CAP",
    "X_BAD_FREQ",
  ])

  const getResistor = (name: string) =>
    json.find((e) => e.type === "source_component" && e.name === name) as
      | { resistance: number; display_resistance?: string }
      | undefined

  expect(getResistor("R_OK")?.resistance).toBeCloseTo(10_000, 6)
  expect(getResistor("R_RKM")?.resistance).toBeCloseTo(4_700, 6)
  expect(getResistor("R_RKM")?.display_resistance).toBe("4.7kΩ")
  expect(getResistor("R_RKM_OHM")?.resistance).toBeCloseTo(1.5, 6)
  expect(getResistor("R_RKM_LEAD")?.resistance).toBeCloseTo(0.47, 6)
  expect(getResistor("R_ZERO")?.resistance).toBe(0)
  expect(getResistor("R_ZERO_OHM")?.resistance).toBe(0)
  expect(getResistor("R_SPICE_MEG")?.resistance).toBeCloseTo(10_000_000, 3)
  expect(getResistor("R_MILLIOHM")?.resistance).toBeCloseTo(0.05, 9)
  expect(getResistor("R_UNIT_R")?.resistance).toBeCloseTo(100, 6)

  const getCrystal = (name: string) =>
    json.find((e) => e.type === "source_component" && e.name === name) as
      | { frequency: number; load_capacitance?: number }
      | undefined

  expect(getCrystal("X_OK")?.frequency).toBeCloseTo(16_000_000, 3)
  expect(getCrystal("X_OK")?.load_capacitance).toBeCloseTo(18e-12, 18)

  for (const badName of [
    "R_STACK",
    "R_KM",
    "R_DUP_OHM",
    "R_DASH",
    "R_DUP_K",
    "X_BAD_FREQ",
    "X_BAD_CAP",
  ]) {
    expect(
      json.find((e) => e.type === "source_component" && e.name === badName),
    ).toBeUndefined()
  }
})
