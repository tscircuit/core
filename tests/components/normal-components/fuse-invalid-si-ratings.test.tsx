import { expect, test } from "bun:test"
import { Fuse } from "lib/components/normal-components/Fuse"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("fuse rejects invalid currentRating values instead of emitting NaN", () => {
  const invalidCurrentRatings: Array<string | number> = [
    "abc",
    "lijA",
    "",
    "   ",
    "10V",
    "10F",
    "10ohm",
    "10kkA",
    "1kMA",
    "10AA",
    "10A-",
    "10m",
    "10m A",
    "1A5",
    "10A 1%",
    "0A",
    0,
    "-1A",
    -1,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    "1e309",
  ]

  for (const currentRating of invalidCurrentRatings) {
    expect(
      () => new Fuse({ name: "F_BAD", currentRating, voltageRating: "24V" }),
    ).toThrow(/currentRating/)
  }
})

test("fuse rejects invalid voltageRating values instead of emitting NaN", () => {
  const invalidVoltageRatings: Array<string | number> = [
    "xyz",
    "lijV",
    "",
    "   ",
    "10A",
    "10F",
    "10ohm",
    "10kkV",
    "1kMV",
    "10VV",
    "10V-",
    "10k",
    "10k V",
    "3V3",
    "24V 5%",
    "0V",
    0,
    "-24V",
    -24,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    "1e309",
  ]

  for (const voltageRating of invalidVoltageRatings) {
    expect(
      () => new Fuse({ name: "F_BAD", currentRating: "2A", voltageRating }),
    ).toThrow(/voltageRating/)
  }
})

test("fuse emits source_failed_to_create_component_error for invalid ratings without breaking valid siblings", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="40mm" height="30mm" routingDisabled>
      <fuse name="F_BAD_CUR" currentRating="abc" voltageRating="24V" />
      <fuse name="F_BAD_UNIT_CUR" currentRating="10V" voltageRating="24V" />
      <fuse name="F_BAD_STACK" currentRating="10kkA" voltageRating="24V" />
      <fuse name="F_BAD_EMPTY" currentRating="" voltageRating="24V" />
      <fuse name="F_BAD_VOLT" currentRating="2A" voltageRating="xyz" />
      <fuse name="F_BAD_UNIT_VOLT" currentRating="2A" voltageRating="10A" />
      <fuse name="F_BAD_ZERO_VOLT" currentRating="2A" voltageRating="0V" />
      <fuse name="F_OK_SI" currentRating="500mA" voltageRating="250V" />
      <fuse name="F_OK_BARE" currentRating="10" voltageRating="220" />
      <fuse name="F_OK_SPACE" currentRating="1.5 A" voltageRating="32 v" />
      <fuse name="F_OK_MICRO" currentRating="300mA" voltageRating="1kV" />
      <fuse name="F_OK_NUM" currentRating={2} voltageRating={60} />
      <fuse name="F_OK_OPT_V" currentRating="2A" />
    </board>,
  )

  await circuit.renderUntilSettled()
  const json = circuit.getCircuitJson()

  const creationErrors = json.filter(
    (e) => e.type === "source_failed_to_create_component_error",
  )
  expect(creationErrors.map((e) => e.component_name).sort()).toEqual([
    "F_BAD_CUR",
    "F_BAD_EMPTY",
    "F_BAD_STACK",
    "F_BAD_UNIT_CUR",
    "F_BAD_UNIT_VOLT",
    "F_BAD_VOLT",
    "F_BAD_ZERO_VOLT",
  ])

  const getFuse = (name: string) =>
    json.find(
      (e) =>
        e.type === "source_component" &&
        e.ftype === "simple_fuse" &&
        e.name === name,
    ) as
      | {
          current_rating_amps: number
          voltage_rating_volts?: number
          display_current_rating?: string
          display_voltage_rating?: string
        }
      | undefined

  expect(getFuse("F_OK_SI")).toMatchObject({
    current_rating_amps: 0.5,
    voltage_rating_volts: 250,
    display_current_rating: "500mA",
    display_voltage_rating: "250V",
  })
  expect(getFuse("F_OK_BARE")).toMatchObject({
    current_rating_amps: 10,
    voltage_rating_volts: 220,
    display_current_rating: "10A",
    display_voltage_rating: "220V",
  })
  expect(getFuse("F_OK_SPACE")).toMatchObject({
    current_rating_amps: 1.5,
    voltage_rating_volts: 32,
    display_current_rating: "1.5A",
    display_voltage_rating: "32V",
  })
  expect(getFuse("F_OK_MICRO")).toMatchObject({
    current_rating_amps: 0.3,
    voltage_rating_volts: 1000,
    display_current_rating: "300mA",
    display_voltage_rating: "1kV",
  })
  expect(getFuse("F_OK_NUM")).toMatchObject({
    current_rating_amps: 2,
    voltage_rating_volts: 60,
    display_current_rating: "2A",
    display_voltage_rating: "60V",
  })
  expect(getFuse("F_OK_OPT_V")?.current_rating_amps).toBe(2)
  expect(getFuse("F_OK_OPT_V")?.voltage_rating_volts).toBeUndefined()

  const sourceFuses = json.filter(
    (e) => e.type === "source_component" && e.ftype === "simple_fuse",
  ) as Array<{
    name: string
    current_rating_amps: number
    voltage_rating_volts?: number
    display_current_rating?: string
    display_voltage_rating?: string
  }>
  expect(sourceFuses).toHaveLength(6)

  for (const comp of sourceFuses) {
    expect(comp.display_current_rating).not.toContain("NaN")
    expect(comp.display_voltage_rating).not.toContain("NaN")
  }
})
