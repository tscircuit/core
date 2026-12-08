import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("holes placed directly in a group move with the group in a grid layout", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="10mm" pcbGrid pcbGridCols={2} pcbGridGap="4mm">
      <group name="G1">
        <resistor name="R1" resistance="1k" footprint="0402" />
        <hole diameter="1mm" pcbY={2} />
        <silkscreentext text="G1" pcbY={-1.5} />
      </group>
      <group name="G2">
        <resistor name="R2" resistance="1k" footprint="0402" />
        <hole diameter="1mm" pcbY={2} />
        <silkscreentext text="G2" pcbY={-1.5} />
      </group>
    </board>,
  )

  circuit.render()

  const [r1, r2] = circuit.db.pcb_component.list()
  const [hole1, hole2] = circuit.db.pcb_hole.list()

  expect(hole1.pcb_group_id).toBe(r1.pcb_group_id)
  expect(hole2.pcb_group_id).toBe(r2.pcb_group_id)
  expect(hole1.x).toBeCloseTo(r1.center.x)
  expect(hole2.x).toBeCloseTo(r2.center.x)

  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
