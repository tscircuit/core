import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("nested group schRotation accumulates around each group origin", async () => {
  const { circuit } = getTestFixture({ platform: { pcbDisabled: true } })

  circuit.add(
    <board>
      <group name="OUTER" schX={1} schY={2} schRotation={90}>
        <group name="INNER" schX={2} schY={0} schRotation={90}>
          <resistor
            name="R1"
            resistance="10k"
            footprint="0402"
            schX={2}
            schY={0}
          />
        </group>
      </group>
      <schematictext
        text="nested group schRotation = 90 + 90"
        schX={-1}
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
  expect(r1Component.center.x).toBeCloseTo(-1)
  expect(r1Component.center.y).toBeCloseTo(4)
  expect(r1Component.symbol_name).toBe("boxresistor_left")

  const r1Ports = circuit.db.schematic_port.list({
    schematic_component_id: r1Component.schematic_component_id,
  })
  expect(r1Ports).toHaveLength(2)
  const r1PortXs = r1Ports.map((port) => port.center.x).sort((a, b) => a - b)
  expect(r1PortXs[0]!).toBeCloseTo(-1.3)
  expect(r1PortXs[1]!).toBeCloseTo(-0.7)
  for (const port of r1Ports) {
    expect(port.center.y).toBeCloseTo(4)
  }

  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
