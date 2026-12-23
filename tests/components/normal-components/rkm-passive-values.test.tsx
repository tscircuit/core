import { expect, test } from "bun:test"
import type {
  SourceSimpleCapacitor,
  SourceSimpleInductor,
  SourceSimplePotentiometer,
  SourceSimpleResistor,
} from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("passive components parse IEC 60062 RKM and SPICE meg values for schematic, BOM, and circuit JSON", async () => {
  const searchedParts: Array<{ name?: string; value?: number }> = []
  const { circuit } = getTestFixture({
    platform: {
      partsEngine: {
        findPart: async ({ sourceComponent }) => {
          if (sourceComponent.type !== "source_component") return {}
          if (sourceComponent.ftype === "simple_resistor") {
            searchedParts.push({
              name: sourceComponent.name,
              value: sourceComponent.resistance,
            })
          }
          if (sourceComponent.ftype === "simple_capacitor") {
            searchedParts.push({
              name: sourceComponent.name,
              value: sourceComponent.capacitance,
            })
          }
          if (sourceComponent.ftype === "simple_inductor") {
            searchedParts.push({
              name: sourceComponent.name,
              value: sourceComponent.inductance,
            })
          }
          return {}
        },
      },
    },
  })

  circuit.add(
    <board routingDisabled>
      <schematictext
        text="RKM & SPICE meg passive values"
        schX={3}
        schY={2.4}
        fontSize={0.22}
      />
      <resistor
        name="R1"
        resistance="4k7"
        footprint="0402"
        schX={0}
        schY={1.2}
      />
      <resistor
        name="R2"
        resistance="1R5"
        footprint="0402"
        schX={2}
        schY={1.2}
      />
      <resistor
        name="R3"
        resistance="0R47"
        footprint="0402"
        schX={4}
        schY={1.2}
      />
      <resistor
        name="R4"
        resistance="1M2"
        footprint="0402"
        schX={6}
        schY={1.2}
      />
      <resistor
        name="R5"
        resistance="1meg"
        footprint="0402"
        schX={8}
        schY={1.2}
      />

      <capacitor
        name="C1"
        capacitance="2u2"
        footprint="0402"
        schX={0}
        schY={0}
      />
      <capacitor
        name="C2"
        capacitance="4n7"
        footprint="0402"
        schX={2}
        schY={0}
      />
      <capacitor
        name="C3"
        capacitance="3p3"
        footprint="0402"
        schX={4}
        schY={0}
      />

      <inductor
        name="L1"
        inductance="4u7"
        footprint="0402"
        schX={0}
        schY={-1.2}
      />
      <inductor
        name="L2"
        inductance="1m5"
        footprint="0402"
        schX={2}
        schY={-1.2}
      />
      <potentiometer name="RV1" maxResistance="4K7" schX={4} schY={-1.2} />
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

  expect(r1.resistance).toBe(4700)
  expect(r1.display_resistance).toBe("4.7kΩ")
  expect(r2.resistance).toBe(1.5)
  expect(r2.display_resistance).toBe("1.5Ω")
  expect(r3.resistance).toBe(0.47)
  expect(r3.display_resistance).toBe("470mΩ")
  expect(r4.resistance).toBe(1_200_000)
  expect(r4.display_resistance).toBe("1.2MΩ")
  expect(r5.resistance).toBe(1_000_000)
  expect(r5.display_resistance).toBe("1MΩ")

  const c1 = circuit.db.source_component.getWhere({
    name: "C1",
  }) as SourceSimpleCapacitor
  const c2 = circuit.db.source_component.getWhere({
    name: "C2",
  }) as SourceSimpleCapacitor
  const c3 = circuit.db.source_component.getWhere({
    name: "C3",
  }) as SourceSimpleCapacitor

  expect(c1.capacitance).toBe(0.0000022)
  expect(c1.display_capacitance).toBe("2u2")
  expect(c2.capacitance).toBe(4.7e-9)
  expect(c2.display_capacitance).toBe("4n7")
  expect(c3.capacitance).toBe(3.3e-12)
  expect(c3.display_capacitance).toBe("3p3")

  const l1 = circuit.db.source_component.getWhere({
    name: "L1",
  }) as SourceSimpleInductor
  const l2 = circuit.db.source_component.getWhere({
    name: "L2",
  }) as SourceSimpleInductor
  const rv1 = circuit.db.source_component.getWhere({
    name: "RV1",
  }) as SourceSimplePotentiometer

  expect(l1.inductance).toBeCloseTo(4.7e-6, 15)
  expect(l1.display_inductance).toBe("4.7µH")
  expect(l2.inductance).toBeCloseTo(1.5e-3, 12)
  expect(l2.display_inductance).toBe("1.5mH")
  expect(rv1.max_resistance).toBe(4700)
  expect(rv1.display_max_resistance).toBe("4.7kΩ")

  expect(searchedParts).toContainEqual({ name: "R1", value: 4700 })
  expect(searchedParts).toContainEqual({ name: "C1", value: 0.0000022 })

  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
