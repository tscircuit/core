import { expect, test } from "bun:test"
import { Potentiometer } from "lib/components/normal-components/Potentiometer"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("potentiometer rejects invalid maxResistance values instead of emitting NaN", () => {
  const invalidValues: Array<string | number> = [
    "abc",
    "xyz",
    "",
    "   ",
    "0",
    0,
    "0Ω",
    "0R",
    "0k",
    "0R0",
    "-1",
    -1,
    "-10k",
    "10V",
    "10F",
    "10A",
    "10Hz",
    "10kkΩ",
    "1kMΩ",
    "10kΩΩ",
    "10k-",
    "10m Ω",
    "10k 1%",
    "4k7V",
    "4R7k",
    "4k7ΩΩ",
    "10A5",
    "4.7K7",
    "4k7.5",
    "4kk7",
    "10.k",
    "10e",
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    "1e309",
    "1e-400",
  ]

  for (const maxResistance of invalidValues) {
    expect(() => new Potentiometer({ name: "P_BAD", maxResistance })).toThrow(
      /maxResistance/,
    )
  }
})

test("potentiometer accepts valid SI, engineering, and RKM maxResistance values", () => {
  const validCases: Array<[string | number, number]> = [
    ["10k", 10_000],
    ["10K", 10_000],
    ["10kΩ", 10_000],
    ["10kohm", 10_000],
    ["10kOhm", 10_000],
    ["10 k", 10_000],
    [" 10k ", 10_000],
    ["100", 100],
    ["100R", 100],
    ["100r", 100],
    ["4K7", 4_700],
    ["4k7", 4_700],
    ["4k7Ω", 4_700],
    ["4k7ohm", 4_700],
    ["1R5", 1.5],
    ["R47", 0.47],
    ["r47", 0.47],
    ["K47", 470],
    ["2M2", 2_200_000],
    ["0R1", 0.1],
    ["0k47", 470],
    ["2k3", 2_300],
    ["10meg", 10_000_000],
    ["10Meg", 10_000_000],
    ["10MEG", 10_000_000],
    ["10megΩ", 10_000_000],
    ["10megohm", 10_000_000],
    ["10Megohm", 10_000_000],
    ["50mΩ", 0.05],
    ["50milliohm", 0.05],
    ["10m", 0.01],
    ["10uΩ", 1e-5],
    ["10µΩ", 1e-5],
    ["10μΩ", 1e-5],
    ["1.5e3", 1_500],
    ["1e3Ω", 1_000],
    ["1e3k", 1_000_000],
    [".5k", 500],
    [10_000, 10_000],
  ]

  for (const [input, expected] of validCases) {
    const pot = new Potentiometer({ name: "P_OK", maxResistance: input })
    expect(pot._parsedProps.maxResistance).toBeCloseTo(expected, 12)
  }
})

test("potentiometer emits source_failed_to_create_component_error for invalid maxResistance without breaking valid siblings", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="40mm" height="30mm" routingDisabled>
      <potentiometer name="P_BAD_STR" maxResistance="abc" />
      <potentiometer name="P_BAD_ZERO" maxResistance="0" />
      <potentiometer name="P_BAD_NEG" maxResistance="-1" />
      <potentiometer name="P_BAD_UNIT" maxResistance="10V" />
      <potentiometer name="P_BAD_EMPTY" maxResistance="" />
      <potentiometer name="P_BAD_STACK" maxResistance="10kkΩ" />
      <potentiometer name="P_BAD_DUP_UNIT" maxResistance="10kΩΩ" />
      <potentiometer name="P_BAD_RKM_UNIT" maxResistance="4k7V" />
      <potentiometer name="P_OK_SI" maxResistance="10k" />
      <potentiometer name="P_OK_RKM" maxResistance="4K7" />
      <potentiometer name="P_OK_UNIT_R" maxResistance="100R" />
      <potentiometer name="P_OK_RKM_LEAD" maxResistance="R47" />
      <potentiometer name="P_OK_RKM_OHM" maxResistance="1R5" />
      <potentiometer name="P_OK_SPICE_MEG" maxResistance="10meg" />
      <potentiometer name="P_OK_MILLIOHM" maxResistance="50mΩ" />
      <potentiometer name="P_OK_PREC" maxResistance="2k3" />
      <potentiometer name="P_OK_NUM" maxResistance={5000} />
    </board>,
  )

  await circuit.renderUntilSettled()
  const json = circuit.getCircuitJson()

  const creationErrors = json.filter(
    (e) => e.type === "source_failed_to_create_component_error",
  )
  expect(creationErrors.map((e) => e.component_name).sort()).toEqual([
    "P_BAD_DUP_UNIT",
    "P_BAD_EMPTY",
    "P_BAD_NEG",
    "P_BAD_RKM_UNIT",
    "P_BAD_STACK",
    "P_BAD_STR",
    "P_BAD_UNIT",
    "P_BAD_ZERO",
  ])

  const getPot = (name: string) =>
    json.find(
      (e) =>
        e.type === "source_component" &&
        e.ftype === "simple_potentiometer" &&
        e.name === name,
    ) as
      | {
          max_resistance: number
          display_max_resistance?: string
        }
      | undefined

  expect(getPot("P_OK_SI")).toMatchObject({
    max_resistance: 10_000,
    display_max_resistance: "10kΩ",
  })
  expect(getPot("P_OK_RKM")).toMatchObject({
    max_resistance: 4_700,
    display_max_resistance: "4.7kΩ",
  })
  expect(getPot("P_OK_UNIT_R")).toMatchObject({
    max_resistance: 100,
    display_max_resistance: "100Ω",
  })
  expect(getPot("P_OK_RKM_LEAD")).toMatchObject({
    max_resistance: 0.47,
    display_max_resistance: "470mΩ",
  })
  expect(getPot("P_OK_RKM_OHM")).toMatchObject({
    max_resistance: 1.5,
    display_max_resistance: "1.5Ω",
  })
  expect(getPot("P_OK_SPICE_MEG")).toMatchObject({
    max_resistance: 10_000_000,
    display_max_resistance: "10MΩ",
  })
  expect(getPot("P_OK_MILLIOHM")).toMatchObject({
    max_resistance: 0.05,
    display_max_resistance: "50mΩ",
  })
  expect(getPot("P_OK_PREC")).toMatchObject({
    max_resistance: 2_300,
    display_max_resistance: "2.3kΩ",
  })
  expect(getPot("P_OK_NUM")).toMatchObject({
    max_resistance: 5_000,
    display_max_resistance: "5kΩ",
  })

  const sourcePots = json.filter(
    (e) => e.type === "source_component" && e.ftype === "simple_potentiometer",
  ) as Array<{
    name: string
    max_resistance: number
    display_max_resistance?: string
  }>
  expect(sourcePots).toHaveLength(9)

  for (const pot of sourcePots) {
    expect(Number.isFinite(pot.max_resistance)).toBe(true)
    expect(pot.max_resistance).toBeGreaterThan(0)
    expect(pot.display_max_resistance).not.toContain("NaN")
  }
})
