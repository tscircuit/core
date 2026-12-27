import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("removing a pcbstiffener or pcbsoldermaskopening deletes only its emitted circuit-json record", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board
      width={20}
      height={12}
      material="flex"
      thickness={0.12}
      schematicDisabled
      routingDisabled
    >
      <pcbstiffener
        name="removable_stiffener"
        shape="rect"
        pcbX={-4}
        pcbY={0}
        width={4}
        height={3}
        layer="bottom"
        material="polyimide"
        thickness={0.2}
      />
      <pcbstiffener
        name="kept_stiffener"
        shape="rect"
        pcbX={4}
        pcbY={0}
        width={4}
        height={3}
        layer="bottom"
        material="fr4"
        thickness={0.2}
      />
      <pcbsoldermaskopening
        name="removable_opening"
        shape="circle"
        pcbX={-4}
        pcbY={0}
        radius={0.8}
        layer="top"
      />
      <pcbsoldermaskopening
        name="kept_opening"
        shape="rect"
        pcbX={4}
        pcbY={0}
        width={2}
        height={1}
        layer="top"
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_stiffener.list()).toHaveLength(2)
  expect(circuit.db.pcb_soldermask_opening.list()).toHaveLength(2)
  const keptOpening = circuit.db.pcb_soldermask_opening
    .list()
    .find((record) => record.shape === "rect")!

  const stiffener = circuit.selectOne(".removable_stiffener")!
  stiffener.shouldBeRemoved = true
  stiffener.runRenderPhase("PcbFlexRender")
  expect(circuit.db.pcb_stiffener.list().map((record) => record.name)).toEqual([
    "kept_stiffener",
  ])
  // Repeat invocation must remain a safe no-op once uninitialized
  stiffener.runRenderPhase("PcbFlexRender")
  expect(circuit.db.pcb_stiffener.list().map((record) => record.name)).toEqual([
    "kept_stiffener",
  ])

  const opening = circuit.selectOne(".removable_opening")!
  opening.shouldBeRemoved = true
  opening.runRenderPhase("PcbPrimitiveRender")
  expect(circuit.db.pcb_soldermask_opening.list()).toEqual([keptOpening])
  opening.runRenderPhase("PcbPrimitiveRender")
  expect(circuit.db.pcb_soldermask_opening.list()).toEqual([keptOpening])
})
