import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("group schRotation rotates explicit-positioned schematic children", async () => {
  const { circuit } = getTestFixture({ platform: { pcbDisabled: true } })

  circuit.add(
    <board>
      <group name="ROTATED" schX={1} schY={2} schRotation={90}>
        <resistor
          name="R1"
          resistance="10k"
          footprint="0402"
          schX={2}
          schY={0}
        />
      </group>
      <group name="UNROTATED" schX={-4} schY={2}>
        <resistor
          name="R2"
          resistance="10k"
          footprint="0402"
          schX={2}
          schY={0}
        />
      </group>
      <schematictext
        text="group schRotation = 90"
        schX={1}
        schY={0}
        fontSize={0.3}
      />
      <schematictext
        text="group schRotation = 0"
        schX={-2}
        schY={0}
        fontSize={0.3}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const r1Source = circuit.db.source_component.getWhere({ name: "R1" })!
  const r1Component = circuit.db.schematic_component.getWhere({
    source_component_id: r1Source.source_component_id,
  })!
  expect(r1Component.center.x).toBeCloseTo(1)
  expect(r1Component.center.y).toBeCloseTo(4)
  expect(r1Component.symbol_name).toBe("boxresistor_up")

  const r1Ports = circuit.db.schematic_port.list({
    schematic_component_id: r1Component.schematic_component_id,
  })
  expect(r1Ports).toHaveLength(2)
  const r1PortYs = r1Ports.map((port) => port.center.y).sort((a, b) => a - b)
  expect(r1PortYs[0]!).toBeCloseTo(3.7)
  expect(r1PortYs[1]!).toBeCloseTo(4.3)
  for (const port of r1Ports) {
    expect(port.center.x).toBeCloseTo(1)
  }

  const r2Source = circuit.db.source_component.getWhere({ name: "R2" })!
  const r2Component = circuit.db.schematic_component.getWhere({
    source_component_id: r2Source.source_component_id,
  })!
  expect(r2Component.center.x).toBeCloseTo(-2)
  expect(r2Component.center.y).toBeCloseTo(2)
  expect(r2Component.symbol_name).toBe("boxresistor_right")

  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
