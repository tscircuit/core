import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("repro: pack layout moves a group that has pcbX/pcbY", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="30mm" height="20mm" routingDisabled>
      <group name="G1" pcbX={10} pcbY={5}>
        <resistor
          name="R1"
          resistance="1k"
          footprint="0402"
          pcbX={1}
          pcbY={1}
        />
        <resistor
          name="R2"
          resistance="1k"
          footprint="0402"
          pcbX={-1}
          pcbY={-1}
        />
      </group>
      {/* Two parts without a position make the board use pack layout */}
      <resistor name="R3" resistance="1k" footprint="0402" />
      <resistor name="R4" resistance="1k" footprint="0402" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const getPcbComponentCenter = (name: string) => {
    const sourceComponent = circuit.db.source_component.getWhere({ name })!
    return circuit.db.pcb_component.getWhere({
      source_component_id: sourceComponent.source_component_id,
    })!.center
  }
  const g1Center = circuit.db.pcb_group.getWhere({ name: "G1" })!.center
  const r1Center = getPcbComponentCenter("R1")
  const r2Center = getPcbComponentCenter("R2")

  // G1 is declared at (10, 5), so R1 belongs at (11, 6) and R2 at (9, 4).
  // Pack layout moves the group to the board origin instead.
  expect(g1Center.x).toBeCloseTo(0)
  expect(g1Center.y).toBeCloseTo(0)
  expect(r1Center.x).toBeCloseTo(1)
  expect(r1Center.y).toBeCloseTo(1)
  expect(r2Center.x).toBeCloseTo(-1)
  expect(r2Center.y).toBeCloseTo(-1)

  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showPcbGroups: true,
    showAnchorOffsets: true,
  })
})
