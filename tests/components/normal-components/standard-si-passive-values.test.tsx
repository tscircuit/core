import { expect, test } from "bun:test"
import type {
  SourceSimpleCapacitor,
  SourceSimpleInductor,
  SourceSimpleResistor,
} from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("standard SI passive value notations continue parsing identically", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board routingDisabled>
      <schematictext
        text="Standard SI passive notations"
        schX={3}
        schY={2.4}
        fontSize={0.22}
      />
      <resistor
        name="R1"
        resistance="4.7k"
        footprint="0402"
        schX={0}
        schY={1.2}
      />
      <resistor
        name="R2"
        resistance="10kΩ"
        footprint="0402"
        schX={2}
        schY={1.2}
      />
      <resistor
        name="R3"
        resistance="10 kOhm"
        footprint="0402"
        schX={4}
        schY={1.2}
      />
      <resistor
        name="R4"
        resistance="100ohm"
        footprint="0402"
        schX={6}
        schY={1.2}
      />
      <resistor
        name="R5"
        resistance="1e3"
        footprint="0402"
        schX={8}
        schY={1.2}
      />
      <resistor
        name="R6"
        resistance={1000}
        footprint="0402"
        schX={10}
        schY={1.2}
      />

      <capacitor
        name="C1"
        capacitance="10uF"
        footprint="0402"
        schX={0}
        schY={0}
      />
      <capacitor
        name="C2"
        capacitance="10µF"
        footprint="0402"
        schX={2}
        schY={0}
      />
      <capacitor
        name="C3"
        capacitance="10μF"
        footprint="0402"
        schX={4}
        schY={0}
      />
      <capacitor
        name="C4"
        capacitance="0.1uF"
        footprint="0402"
        schX={6}
        schY={0}
      />
      <capacitor
        name="C5"
        capacitance="100nF"
        footprint="0402"
        schX={8}
        schY={0}
      />

      <inductor
        name="L1"
        inductance="10mH"
        footprint="0402"
        schX={0}
        schY={-1.2}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const r1 = circuit.db.source_component.getWhere({
    name: "R1",
  }) as SourceSimpleResistor
  const r2 = circuit.db.source_component.getWhere({
    name: "R2",
  }) as SourceSimpleResistor
  const r3 = circuit.db.source_component.getWhere({
    name: "R3",
  }) as SourceSimpleResistor
  const r4 = circuit.db.source_component.getWhere({
    name: "R4",
  }) as SourceSimpleResistor
  const r5 = circuit.db.source_component.getWhere({
    name: "R5",
  }) as SourceSimpleResistor
  const r6 = circuit.db.source_component.getWhere({
    name: "R6",
  }) as SourceSimpleResistor

  expect(r1.resistance).toBe(4700)
  expect(r2.resistance).toBe(10000)
  expect(r3.resistance).toBe(10000)
  expect(r4.resistance).toBe(100)
  expect(r5.resistance).toBe(1000)
  expect(r6.resistance).toBe(1000)

  const c1 = circuit.db.source_component.getWhere({
    name: "C1",
  }) as SourceSimpleCapacitor
  const c2 = circuit.db.source_component.getWhere({
    name: "C2",
  }) as SourceSimpleCapacitor
  const c3 = circuit.db.source_component.getWhere({
    name: "C3",
  }) as SourceSimpleCapacitor
  const c4 = circuit.db.source_component.getWhere({
    name: "C4",
  }) as SourceSimpleCapacitor
  const c5 = circuit.db.source_component.getWhere({
    name: "C5",
  }) as SourceSimpleCapacitor

  expect(c1.capacitance).toBe(0.00001)
  expect(c2.capacitance).toBe(0.00001)
  expect(c3.capacitance).toBe(0.00001)
  expect(c4.capacitance).toBe(1e-7)
  expect(c5.capacitance).toBe(1e-7)

  const l1 = circuit.db.source_component.getWhere({
    name: "L1",
  }) as SourceSimpleInductor
  expect(l1.inductance).toBe(0.01)

  expect(circuit.db.source_failed_to_create_component_error.list()).toEqual([])
  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
