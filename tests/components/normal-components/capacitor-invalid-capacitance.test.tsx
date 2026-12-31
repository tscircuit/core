import { expect, test } from "bun:test"
import { source_simple_capacitor } from "circuit-json"
import { Capacitor } from "lib/components/normal-components/Capacitor"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("capacitor rejects invalid capacitance values and emits validation errors instead of NaN circuit json", async () => {
  for (const invalidCapacitance of [
    "lijF",
    "not-a-capacitance",
    "",
    "   ",
    "10V",
    "4.7e-6V",
    "10ohm",
    "4R7",
    "4r7",
    "100R",
    "3V3",
    "4H7",
    "4u7u",
    "10kkF",
    "100nnF",
    "1kpF",
    "10u-",
    "10uFF",
    "10..5uF",
    "10uF20",
    "0uF",
    "0u0",
    "-10uF",
    "-4u7",
    "-4.7e-6",
    0,
    -1,
    Number.NaN,
    Number.POSITIVE_INFINITY,
  ]) {
    expect(
      () =>
        new Capacitor({
          name: "C_BAD",
          footprint: "0402",
          capacitance: invalidCapacitance,
        }),
    ).toThrow()
  }

  const { circuit } = getTestFixture()

  circuit.add(
    <board routingDisabled>
      <capacitor name="C1" capacitance="lijF" footprint="0402" />
      <capacitor name="C2" capacitance="" footprint="0402" />
      <capacitor name="C3" capacitance="10V" footprint="0402" />
      <capacitor name="C4" capacitance="0uF" footprint="0402" />
      <capacitor name="C5" capacitance="-10uF" footprint="0402" />
      <capacitor name="C6" capacitance="10kkF" footprint="0402" />
      <capacitor name="C_OK1" capacitance="10uF" footprint="0402" />
      <capacitor name="C_OK2" capacitance="0.1uf" footprint="0402" />
      <capacitor name="C_OK3" capacitance="100nf" footprint="0402" />
      <capacitor name="C_OK4" capacitance="100n" footprint="0402" />
      <capacitor name="C_OK5" capacitance="10µF" footprint="0402" />
      <capacitor name="C_OK6" capacitance={1e-6} footprint="0402" />
      <capacitor name="C_OK7" capacitance="4.7e-6" footprint="0402" />
      <capacitor name="C_OK8" capacitance="4.7e-6F" footprint="0402" />
      <capacitor name="C_OK9" capacitance="4.7e-6 f" footprint="0402" />
      <capacitor name="C_OK10" capacitance="4u7" footprint="0402" />
      <capacitor name="C_OK11" capacitance="2n2" footprint="0402" />
      <capacitor name="C_OK12" capacitance="4p7" footprint="0402" />
      <capacitor name="C_OK13" capacitance="u47" footprint="0402" />
      <capacitor name="C_OK14" capacitance="4F7" footprint="0402" />
      <capacitor name="C_OK15" capacitance="10f" footprint="0402" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const sourceCapacitors = circuit.db.source_component.list({
    ftype: "simple_capacitor",
  })
  expect(sourceCapacitors.map((c) => c.name)).toEqual([
    "C_OK1",
    "C_OK2",
    "C_OK3",
    "C_OK4",
    "C_OK5",
    "C_OK6",
    "C_OK7",
    "C_OK8",
    "C_OK9",
    "C_OK10",
    "C_OK11",
    "C_OK12",
    "C_OK13",
    "C_OK14",
    "C_OK15",
  ])

  const capacitanceByName = Object.fromEntries(
    sourceCapacitors.map((c) => [
      c.name,
      c.ftype === "simple_capacitor" ? c.capacitance : undefined,
    ]),
  )
  expect(capacitanceByName.C_OK1).toBeCloseTo(10e-6, 15)
  expect(capacitanceByName.C_OK2).toBeCloseTo(0.1e-6, 15)
  expect(capacitanceByName.C_OK3).toBeCloseTo(100e-9, 15)
  expect(capacitanceByName.C_OK4).toBeCloseTo(100e-9, 15)
  expect(capacitanceByName.C_OK5).toBeCloseTo(10e-6, 15)
  expect(capacitanceByName.C_OK6).toBeCloseTo(1e-6, 15)
  expect(capacitanceByName.C_OK7).toBeCloseTo(4.7e-6, 15)
  expect(capacitanceByName.C_OK8).toBeCloseTo(4.7e-6, 15)
  expect(capacitanceByName.C_OK9).toBeCloseTo(4.7e-6, 15)
  expect(capacitanceByName.C_OK10).toBeCloseTo(4.7e-6, 15)
  expect(capacitanceByName.C_OK11).toBeCloseTo(2.2e-9, 15)
  expect(capacitanceByName.C_OK12).toBeCloseTo(4.7e-12, 18)
  expect(capacitanceByName.C_OK13).toBeCloseTo(0.47e-6, 15)
  expect(capacitanceByName.C_OK14).toBeCloseTo(4.7, 12)
  expect(capacitanceByName.C_OK15).toBeCloseTo(10e-15, 20)

  for (const comp of sourceCapacitors) {
    expect(source_simple_capacitor.safeParse(comp).success).toBe(true)
    if (comp.ftype === "simple_capacitor") {
      expect(comp.display_capacitance).not.toContain("NaN")
    }
  }

  const errors = circuit.db.source_failed_to_create_component_error.list()
  expect(errors.map((e) => e.component_name)).toEqual([
    "C1",
    "C2",
    "C3",
    "C4",
    "C5",
    "C6",
  ])

  const circuitJson = circuit.getCircuitJson()
  const serializedCapacitors = circuitJson.filter(
    (el) => el.type === "source_component" && el.ftype === "simple_capacitor",
  )
  expect(serializedCapacitors).toHaveLength(15)
  for (const cap of serializedCapacitors) {
    if (cap.type === "source_component" && cap.ftype === "simple_capacitor") {
      expect(cap.capacitance).toBeGreaterThan(0)
      expect(cap.display_capacitance).not.toContain("NaN")
    }
  }
})
