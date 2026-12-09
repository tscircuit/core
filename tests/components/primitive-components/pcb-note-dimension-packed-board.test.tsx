import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcbnotedimension and fabricationnotedimension resolve final packed positions on a pcbPack board", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="24mm" height="18mm" pcbPack routingDisabled schematicDisabled>
      <pcbnotetext
        pcbX={0}
        pcbY={7}
        fontSize={0.7}
        text="PACKED BOARD: DIMENSIONS MATCH PACKED CENTERS"
      />
      <resistor name="R1" resistance="10k" footprint="0603" />
      <resistor name="R2" resistance="10k" footprint="0603" />
      <pcbnotedimension
        from=".R1"
        to=".R2"
        offset={4}
        fontSize={0.7}
        arrowSize={0.6}
      />
      <fabricationnotedimension
        from=".R1"
        to=".R2"
        offset={-4}
        fontSize={0.7}
        arrowSize={0.6}
      />
    </board>,
  )

  circuit.render()

  const r1 = circuit.db.pcb_component.get(
    circuit.selectOne(".R1")!.pcb_component_id!,
  )!
  const r2 = circuit.db.pcb_component.get(
    circuit.selectOne(".R2")!.pcb_component_id!,
  )!
  const expectedDistance = Math.hypot(
    r2.center.x - r1.center.x,
    r2.center.y - r1.center.y,
  )
  expect(expectedDistance).toBeGreaterThan(1)

  const noteDim = circuit.db.pcb_note_dimension.list()[0]!
  expect(noteDim.from.x).toBeCloseTo(r1.center.x, 4)
  expect(noteDim.from.y).toBeCloseTo(r1.center.y, 4)
  expect(noteDim.to.x).toBeCloseTo(r2.center.x, 4)
  expect(noteDim.to.y).toBeCloseTo(r2.center.y, 4)
  expect(noteDim.text).toBe(`${expectedDistance.toFixed(2)}mm`)
  expect(noteDim.offset_direction).toBeDefined()

  const fabDim = circuit.db.pcb_fabrication_note_dimension.list()[0]!
  expect(fabDim.from.x).toBeCloseTo(r1.center.x, 4)
  expect(fabDim.from.y).toBeCloseTo(r1.center.y, 4)
  expect(fabDim.to.x).toBeCloseTo(r2.center.x, 4)
  expect(fabDim.to.y).toBeCloseTo(r2.center.y, 4)
  expect(fabDim.text).toBe(`${expectedDistance.toFixed(2)}mm`)
  expect(fabDim.offset_direction).toBeDefined()

  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
