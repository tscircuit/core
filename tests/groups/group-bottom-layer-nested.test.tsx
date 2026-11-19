import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("nested bottom-side groups match explicit bottom-side member placements", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={30} height={24} schematicDisabled routingDisabled>
      <group name="outer" pcbX={3} pcbY={-2} pcbRotation={30} layer="bottom">
        <chip name="U1" footprint="0603" pcbX={4} pcbY={-1} pcbRotation={10} />
        <group name="inner" pcbX={-2} pcbY={5} pcbRotation={40} layer="bottom">
          <chip name="U2" footprint="0603" pcbX={2} pcbY={1} pcbRotation={15} />
        </group>
      </group>
      <pcbnotetext text="U1 and U2 each flip once" pcbY={-8} />
    </board>,
  )

  const { circuit: explicitFlip } = getTestFixture()
  explicitFlip.add(
    <board width={30} height={24} schematicDisabled routingDisabled>
      <group name="outer" pcbX={3} pcbY={-2} pcbRotation={30}>
        <chip
          name="U1"
          footprint="0603"
          pcbX={-4}
          pcbY={-1}
          pcbRotation={-10}
          layer="bottom"
        />
        <group name="inner" pcbX={-2} pcbY={5} pcbRotation={40}>
          <chip
            name="U2"
            footprint="0603"
            pcbX={-2}
            pcbY={1}
            pcbRotation={-15}
            layer="bottom"
          />
        </group>
      </group>
      <pcbnotetext text="U1 and U2 each flip once" pcbY={-8} />
    </board>,
  )

  explicitFlip.render()
  circuit.render()

  expect(circuit.db.pcb_component.list()).toEqual(
    explicitFlip.db.pcb_component.list(),
  )
  expect(circuit.db.pcb_smtpad.list()).toEqual(
    explicitFlip.db.pcb_smtpad.list(),
  )
  await expect(circuit.getCircuitJson()).toMatchPcbSnapshot(import.meta.path)
})
