import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("group schRotation rotates custom symbol artwork and ports once", async () => {
  const { circuit } = getTestFixture({ platform: { pcbDisabled: true } })

  circuit.add(
    <board>
      <group name="G1" schX={1} schY={2} schRotation={90}>
        <chip
          name="U1"
          schX={2}
          schY={0}
          symbol={
            <symbol>
              <schematicrect width={0.8} height={0.4} />
              <schematicline x1={-0.4} y1={0} x2={0.4} y2={0} />
              <port
                name="IN"
                pinNumber={1}
                direction="left"
                schX={-1}
                schY={0}
              />
              <port
                name="OUT"
                pinNumber={2}
                direction="right"
                schX={1}
                schY={0}
              />
            </symbol>
          }
        />
      </group>
      <schematictext
        text="custom symbol in rotated group"
        schX={1}
        schY={0}
        fontSize={0.3}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const u1 = circuit.selectOne(".U1")!
  const u1Component = circuit.db.schematic_component.getWhere({
    source_component_id: u1.source_component_id!,
  })!
  expect(u1Component.center.x).toBeCloseTo(1)
  expect(u1Component.center.y).toBeCloseTo(4)

  const rect = circuit.db.schematic_rect.getWhere({
    schematic_component_id: u1Component.schematic_component_id,
  })!
  expect(rect.center.x).toBeCloseTo(1)
  expect(rect.center.y).toBeCloseTo(4)
  expect(rect.rotation).toBeCloseTo(90)

  const line = circuit.db.schematic_line.getWhere({
    schematic_component_id: u1Component.schematic_component_id,
  })!
  expect(line.x1).toBeCloseTo(1)
  expect(line.x2).toBeCloseTo(1)
  expect(Math.abs(line.y2 - line.y1)).toBeCloseTo(0.8)

  const ports = circuit.db.schematic_port.list({
    schematic_component_id: u1Component.schematic_component_id,
  })
  expect(ports).toHaveLength(2)
  const portYs = ports.map((port) => port.center.y).sort((a, b) => a - b)
  expect(portYs[0]!).toBeCloseTo(3)
  expect(portYs[1]!).toBeCloseTo(5)
  for (const port of ports) {
    expect(port.center.x).toBeCloseTo(1)
  }

  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
