import { test, expect } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// Grid layout moved each group's resistor but left the group's
// fabricationnotepath at its pre-layout position, because the path had no
// pcb_group_id of its own group.
test("pcb-grid fabrication note paths follow their group", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="30mm" height="15mm" routingDisabled>
      <group pcbGrid pcbGridCols={2} pcbGridGap="5mm">
        <group name="G1">
          <resistor name="R1" resistance="1k" footprint="0402" />
          <fabricationnotepath
            route={[
              { x: -1, y: -1 },
              { x: 1, y: -1 },
            ]}
            strokeWidth={0.2}
          />
        </group>
        <group name="G2">
          <resistor name="R2" resistance="1k" footprint="0402" />
          <fabricationnotepath
            route={[
              { x: -1, y: -1 },
              { x: 1, y: -1 },
            ]}
            strokeWidth={0.2}
          />
        </group>
      </group>
    </board>,
  )

  await circuit.renderUntilSettled()

  const [r1, r2] = circuit.db.pcb_component.list()
  const [path1, path2] = circuit.db.pcb_fabrication_note_path.list()
  expect(path1).toHaveProperty("pcb_group_id", r1.pcb_group_id)
  expect(path2).toHaveProperty("pcb_group_id", r2.pcb_group_id)
  expect(path1.route[0].x).not.toBe(path2.route[0].x)

  const midX = (path: typeof path1) =>
    (path.route[0].x + path.route[path.route.length - 1].x) / 2
  expect(midX(path1)).toBeCloseTo(r1.center.x, 3)
  expect(midX(path2)).toBeCloseTo(r2.center.x, 3)

  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
