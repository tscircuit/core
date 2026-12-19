import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// Repro for https://github.com/tscircuit/core/issues/6084
// Malformed component values build without any error. Stacked SI prefixes
// are multiplied together, and unknown text after the number is dropped.
test("malformed resistance/capacitance/frequency values are silently accepted", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="40mm" height="30mm" routeRemaining={false}>
      <resistor name="R1" resistance="10kΩ" footprint="0402" pcbX={-15} />
      <resistor name="R2" resistance="10kk" footprint="0402" pcbX={-10} />
      <resistor name="R3" resistance="10k-" footprint="0402" pcbX={-5} />
      <resistor name="R4" resistance="10kΩΩ" footprint="0402" pcbX={0} />
      <resistor name="R5" resistance="10kkΩ" footprint="0402" pcbX={5} />
      <capacitor name="C1" capacitance="100nnF" footprint="0402" pcbX={10} />
      <crystal
        name="X1"
        frequency="1kMHz"
        loadCapacitance="18pF"
        footprint="hc49"
        pcbY={-8}
      />
    </board>,
  )

  circuit.render()

  const byName = (name: string) =>
    circuit.db.source_component.list().find((c) => c.name === name) as any

  // Control: a correct value parses as expected
  expect(byName("R1").resistance).toBe(10_000)

  // Leftover characters after the prefix are dropped and only the number is
  // kept. Each of these should fail the build instead of becoming 10 Ω.
  expect(byName("R2").resistance).toBe(10)
  expect(byName("R3").resistance).toBe(10)
  expect(byName("R4").resistance).toBe(10)

  // Stacked prefixes are multiplied: k * kΩ = 10 MΩ. Should fail the build.
  expect(byName("R5").resistance).toBe(10_000_000)
  expect(byName("R5").display_resistance).toBe("10MΩ")

  // n * nF = 1e-16 F. Should fail the build.
  expect(byName("C1").capacitance).toBeCloseTo(1e-16, 25)

  // k * MHz = 1 GHz. Should fail the build.
  expect(byName("X1").frequency).toBe(1e9)

  // No error elements are produced for any of the malformed values (only
  // the expected missing-trace warnings)
  const errors = circuit
    .getCircuitJson()
    .filter((el) => el.type.endsWith("_error"))
  expect(errors).toEqual([])
})
