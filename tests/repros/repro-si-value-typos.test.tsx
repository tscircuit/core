import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// https://github.com/tscircuit/core/issues/6084
// Each typo below should fail the build. Instead it silently becomes another
// value, which the schematic labels and the parts engine then use.
test("typos in component values become different values", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="40mm" height="30mm" routeRemaining={false}>
      <resistor name="R1" resistance="10kkΩ" footprint="0402" schX={-6} />
      <resistor name="R2" resistance="10kΩΩ" footprint="0402" schX={-3} />
      <resistor name="R3" resistance="10k-" footprint="0402" schX={0} />
      <resistor name="R4" resistance="10kk" footprint="0402" schX={3} />
      <resistor name="R5" resistance="10kΩ" footprint="0402" schX={6} />
      <capacitor
        name="C1"
        capacitance="100nnF"
        footprint="0402"
        schX={-3}
        schY={-3}
      />
      <capacitor
        name="C2"
        capacitance="100nF"
        footprint="0402"
        schX={3}
        schY={-3}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  const resistances = Object.fromEntries(
    circuit.db.source_component
      .list()
      .filter((c) => c.ftype === "simple_resistor")
      .map((c) => [c.name, c.resistance]),
  )
  // BUG: only R5 (the control) is valid; the others should be rejected
  expect(resistances).toEqual({
    R1: 10_000_000,
    R2: 10,
    R3: 10,
    R4: 10,
    R5: 10_000,
  })
  // BUG: C1 "100nnF" multiplies both prefixes into 1e-16 F
  const c1 = circuit.db.source_component.getWhere({ name: "C1" })
  if (c1?.ftype !== "simple_capacitor") throw new Error("C1 missing")
  expect(c1.capacitance).toBeCloseTo(1e-16, 25)
  expect(circuit.db.source_failed_to_create_component_error.list()).toEqual([])

  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
