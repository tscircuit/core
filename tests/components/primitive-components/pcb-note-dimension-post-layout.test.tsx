import { expect, test } from "bun:test"
import type { Port } from "lib/components/primitive-components/Port"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcbnotedimension and fabricationnotedimension update endpoints, text, and offset direction after flex layout", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="30mm" height="22mm" routingDisabled schematicDisabled>
      <pcbnotetext
        pcbX={0}
        pcbY={9}
        fontSize={0.9}
        text="POST-LAYOUT DIMENSIONS: FLEX + PORT SELECTORS"
      />
      <pcbnotedimension from="R1" to="R2" offset={3} />
      <pcbnotedimension from=".R1 > .pin1" to=".R2 > .pin2" offset={-3.5} />
      <fabricationnotedimension from=".R1" to=".R2" offset={-6.5} />
      <group pcbFlex pcbFlexGap="6mm">
        <resistor name="R1" resistance="10k" footprint="0603" />
        <resistor name="R2" resistance="10k" footprint="0603" />
      </group>
    </board>,
  )

  circuit.render()

  const r1 = circuit.db.pcb_component.get(
    circuit.selectOne(".R1")!.pcb_component_id!,
  )!
  const r2 = circuit.db.pcb_component.get(
    circuit.selectOne(".R2")!.pcb_component_id!,
  )!
  const r1Pin1 = circuit.db.pcb_port.get(
    (circuit.selectOne(".R1 > .pin1") as Port).pcb_port_id!,
  )!
  const r2Pin2 = circuit.db.pcb_port.get(
    (circuit.selectOne(".R2 > .pin2") as Port).pcb_port_id!,
  )!

  const noteDimensions = circuit.db.pcb_note_dimension.list()
  expect(noteDimensions).toHaveLength(2)

  const [centerNoteDim, portNoteDim] = noteDimensions
  expect(centerNoteDim.from.x).toBeCloseTo(r1.center.x, 4)
  expect(centerNoteDim.from.y).toBeCloseTo(r1.center.y, 4)
  expect(centerNoteDim.to.x).toBeCloseTo(r2.center.x, 4)
  expect(centerNoteDim.to.y).toBeCloseTo(r2.center.y, 4)
  expect(centerNoteDim.text).toBe("8.45mm")
  expect(centerNoteDim.offset_direction?.x).toBeCloseTo(0, 6)
  expect(centerNoteDim.offset_direction?.y).toBeCloseTo(1, 6)

  expect(portNoteDim.from.x).toBeCloseTo(r1Pin1.x, 4)
  expect(portNoteDim.from.y).toBeCloseTo(r1Pin1.y, 4)
  expect(portNoteDim.to.x).toBeCloseTo(r2Pin2.x, 4)
  expect(portNoteDim.to.y).toBeCloseTo(r2Pin2.y, 4)
  expect(portNoteDim.text).toBe("10.10mm")
  expect(portNoteDim.offset_direction?.x).toBeCloseTo(0, 6)
  expect(portNoteDim.offset_direction?.y).toBeCloseTo(1, 6)

  const fabDimensions = circuit.db.pcb_fabrication_note_dimension.list()
  expect(fabDimensions).toHaveLength(1)
  expect(fabDimensions[0].from.x).toBeCloseTo(r1.center.x, 4)
  expect(fabDimensions[0].from.y).toBeCloseTo(r1.center.y, 4)
  expect(fabDimensions[0].to.x).toBeCloseTo(r2.center.x, 4)
  expect(fabDimensions[0].to.y).toBeCloseTo(r2.center.y, 4)
  expect(fabDimensions[0].text).toBe("8.45mm")
  expect(fabDimensions[0].offset_direction?.x).toBeCloseTo(0, 6)
  expect(fabDimensions[0].offset_direction?.y).toBeCloseTo(1, 6)

  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
