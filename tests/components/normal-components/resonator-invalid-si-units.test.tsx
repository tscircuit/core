import { expect, test } from "bun:test"
import { Resonator } from "lib/components/normal-components/Resonator"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("resonator rejects invalid frequency values instead of emitting NaN", () => {
  const invalidFrequencies: Array<string | number> = [
    "abc",
    ".",
    "",
    "   ",
    "0",
    "0Hz",
    0,
    "-1",
    "-16MHz",
    -16e6,
    "10V",
    "10kohm",
    "18pF",
    "10MMHz",
    "1kMHz",
    "16MHzHz",
    "16MHz-",
    "16M",
    "16M Hz",
    "16MHz 1%",
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    "1e309",
  ]

  for (const frequency of invalidFrequencies) {
    expect(
      () =>
        new Resonator({ name: "K_BAD", frequency, loadCapacitance: "18pF" }),
    ).toThrow(/frequency/)
  }
})

test("resonator rejects invalid loadCapacitance values instead of emitting NaN", () => {
  const invalidCapacitances: Array<string | number> = [
    "abc",
    ".",
    "",
    "   ",
    "-1",
    "-18pF",
    -18e-12,
    "10V",
    "10kohm",
    "16MHz",
    "10ppF",
    "1kpF",
    "18pFpF",
    "18pF-",
    "18p",
    "18p F",
    "18pF 5%",
    "2p2",
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    "1e309",
  ]

  for (const loadCapacitance of invalidCapacitances) {
    expect(
      () =>
        new Resonator({ name: "K_BAD", frequency: "16MHz", loadCapacitance }),
    ).toThrow(/loadCapacitance/)
  }
})

test("resonator accepts valid frequency and loadCapacitance values", () => {
  const validFrequencies: Array<[string | number, number]> = [
    ["440Hz", 440],
    ["4kHz", 4_000],
    ["32.768kHz", 32_768],
    ["16MHz", 16_000_000],
    ["16 MHz", 16_000_000],
    [" 16MHz ", 16_000_000],
    ["1GHz", 1_000_000_000],
    ["16", 16],
    ["1e6", 1_000_000],
    ["1.5e3Hz", 1_500],
    [".5MHz", 500_000],
    [16_000_000, 16_000_000],
    [440, 440],
  ]

  for (const [frequency, expected] of validFrequencies) {
    const r = new Resonator({
      name: "K_OK",
      frequency,
      loadCapacitance: "18pF",
    })
    expect(r._parsedProps.frequency).toBeCloseTo(expected, 12)
  }

  const validCapacitances: Array<[string | number, number]> = [
    ["18pF", 18e-12],
    ["18 pF", 18e-12],
    [" 12.5pF ", 12.5e-12],
    ["18pf", 18e-12],
    ["12nF", 12e-9],
    ["1uF", 1e-6],
    ["1µF", 1e-6],
    ["1μF", 1e-6],
    ["100uF", 1e-4],
    ["100fF", 1e-13],
    ["1F", 1],
    ["18", 18],
    ["0", 0],
    ["0pF", 0],
    [0, 0],
    [".5pF", 0.5e-12],
    ["1e-11", 1e-11],
    ["1.8e1pF", 18e-12],
    [18e-12, 18e-12],
  ]

  for (const [loadCapacitance, expected] of validCapacitances) {
    const r = new Resonator({
      name: "K_OK",
      frequency: "16MHz",
      loadCapacitance,
    })
    expect(r._parsedProps.loadCapacitance).toBe(expected)
  }
})

test("resonator emits source_failed_to_create_component_error for invalid SI values without breaking valid siblings", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="40mm" height="30mm" routingDisabled>
      <resonator name="K_BAD_FREQ_STR" frequency="abc" loadCapacitance="18pF" />
      <resonator name="K_BAD_FREQ_ZERO" frequency="0" loadCapacitance="18pF" />
      <resonator
        name="K_BAD_FREQ_NEG"
        frequency="-16MHz"
        loadCapacitance="18pF"
      />
      <resonator
        name="K_BAD_FREQ_UNIT"
        frequency="10V"
        loadCapacitance="18pF"
      />
      <resonator name="K_BAD_FREQ_EMPTY" frequency="" loadCapacitance="18pF" />
      <resonator
        name="K_BAD_FREQ_STACK"
        frequency="10MMHz"
        loadCapacitance="18pF"
      />
      <resonator
        name="K_BAD_FREQ_DUP"
        frequency="16MHzHz"
        loadCapacitance="18pF"
      />
      <resonator name="K_BAD_CAP_STR" frequency="16MHz" loadCapacitance="abc" />
      <resonator name="K_BAD_CAP_DOT" frequency="16MHz" loadCapacitance="." />
      <resonator name="K_BAD_CAP_NEG" frequency="16MHz" loadCapacitance="-1" />
      <resonator
        name="K_BAD_CAP_UNIT"
        frequency="16MHz"
        loadCapacitance="10V"
      />
      <resonator name="K_BAD_CAP_EMPTY" frequency="16MHz" loadCapacitance="" />
      <resonator
        name="K_BAD_CAP_STACK"
        frequency="16MHz"
        loadCapacitance="10ppF"
      />
      <resonator
        name="K_BAD_CAP_DUP"
        frequency="16MHz"
        loadCapacitance="18pFpF"
      />
      <resonator name="K_OK_MHZ" frequency="16MHz" loadCapacitance="18pF" />
      <resonator name="K_OK_KHZ" frequency="4kHz" loadCapacitance="12nF" />
      <resonator name="K_OK_HZ" frequency="440Hz" loadCapacitance={0} />
      <resonator
        name="K_OK_NUM"
        frequency={8_000_000}
        loadCapacitance={22e-12}
      />
      <resonator name="K_OK_UF" frequency="1GHz" loadCapacitance="1uF" />
      <resonator name="K_OK_F" frequency="10MHz" loadCapacitance="1F" />
    </board>,
  )

  await circuit.renderUntilSettled()
  const json = circuit.getCircuitJson()

  const creationErrors = json.filter(
    (e) => e.type === "source_failed_to_create_component_error",
  )
  expect(creationErrors.map((e) => e.component_name).sort()).toEqual([
    "K_BAD_CAP_DOT",
    "K_BAD_CAP_DUP",
    "K_BAD_CAP_EMPTY",
    "K_BAD_CAP_NEG",
    "K_BAD_CAP_STACK",
    "K_BAD_CAP_STR",
    "K_BAD_CAP_UNIT",
    "K_BAD_FREQ_DUP",
    "K_BAD_FREQ_EMPTY",
    "K_BAD_FREQ_NEG",
    "K_BAD_FREQ_STACK",
    "K_BAD_FREQ_STR",
    "K_BAD_FREQ_UNIT",
    "K_BAD_FREQ_ZERO",
  ])

  const getResonator = (name: string) =>
    json.find(
      (e) =>
        e.type === "source_component" &&
        e.ftype === "simple_resonator" &&
        e.name === name,
    ) as
      | {
          name: string
          frequency: number
          load_capacitance?: number
        }
      | undefined

  expect(getResonator("K_OK_MHZ")).toMatchObject({
    frequency: 16_000_000,
    load_capacitance: 18e-12,
  })
  expect(getResonator("K_OK_KHZ")).toMatchObject({
    frequency: 4_000,
    load_capacitance: 12e-9,
  })
  expect(getResonator("K_OK_HZ")).toMatchObject({
    frequency: 440,
    load_capacitance: 0,
  })
  expect(getResonator("K_OK_NUM")).toMatchObject({
    frequency: 8_000_000,
    load_capacitance: 22e-12,
  })
  expect(getResonator("K_OK_UF")).toMatchObject({
    frequency: 1_000_000_000,
    load_capacitance: 1e-6,
  })
  expect(getResonator("K_OK_F")).toMatchObject({
    frequency: 10_000_000,
    load_capacitance: 1,
  })

  const sourceResonators = json.filter(
    (e) => e.type === "source_component" && e.ftype === "simple_resonator",
  ) as Array<{
    name: string
    frequency: number
    load_capacitance?: number
  }>
  expect(sourceResonators).toHaveLength(6)

  for (const r of sourceResonators) {
    expect(Number.isFinite(r.frequency)).toBe(true)
    expect(r.frequency).toBeGreaterThan(0)
    expect(Number.isFinite(r.load_capacitance)).toBe(true)
    expect(r.load_capacitance!).toBeGreaterThanOrEqual(0)
  }

  const zeroCapResonator = new Resonator({
    name: "K_ZERO_CAP",
    frequency: "440Hz",
    loadCapacitance: 0,
  })
  expect(zeroCapResonator._getSchematicSymbolDisplayValue()).toBe("440Hz")
})
