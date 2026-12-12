import { test, expect } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// Grid layout moved each group's resistor and silkscreenrect but left the
// group's silkscreenline at its pre-layout position, because the line took
// its pcb_group_id from the subcircuit instead of its own group.
test("pcb-grid silkscreen lines follow their group", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="30mm" height="15mm" routingDisabled>
      <group pcbGrid pcbGridCols={2} pcbGridGap="5mm">
        <group name="G1">
          <resistor name="R1" resistance="1k" footprint="0402" />
          <silkscreenline x1={-2} y1={-1} x2={2} y2={-1} strokeWidth={0.2} />
          <silkscreenrect pcbY={1} width={4} height={0.5} />
        </group>
        <group name="G2">
          <resistor name="R2" resistance="1k" footprint="0402" />
          <silkscreenline x1={-2} y1={-1} x2={2} y2={-1} strokeWidth={0.2} />
          <silkscreenrect pcbY={1} width={4} height={0.5} />
        </group>
      </group>
      <pcbnotetext
        text="EACH GROUP: LINE UNDER RESISTOR, RECT ABOVE"
        pcbY={5}
        fontSize={1}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const [r1, r2] = circuit.db.pcb_component.list()
  const [line1, line2] = circuit.db.pcb_silkscreen_line.list()
  expect(line1.pcb_group_id).toBe(r1.pcb_group_id)
  expect(line2.pcb_group_id).toBe(r2.pcb_group_id)
  expect(line1.x1).not.toBe(line2.x1)

  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
