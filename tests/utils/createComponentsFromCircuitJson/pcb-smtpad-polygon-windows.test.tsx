import { expect, test } from "bun:test"
import type { AnyCircuitElement } from "circuit-json"
import { Footprint } from "lib/components/primitive-components/Footprint"
import { SmtPad } from "lib/components/primitive-components/SmtPad"
import { createComponentsFromCircuitJson } from "lib/utils/createComponentsFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("polygon stencil windows stay separate on an imported rectangular pad", async () => {
  const { circuit } = getTestFixture()
  const left = [
    { x: -1.5, y: -1 },
    { x: 0.5, y: -1 },
    { x: 0.5, y: 1 },
    { x: -1, y: 1 },
    { x: -1.5, y: 0.5 },
  ]
  const right = [
    { x: 1.5, y: -1 },
    { x: 3.5, y: -1 },
    { x: 3.5, y: 1 },
    { x: 1.5, y: 1 },
  ]
  const hole = [
    { x: 2, y: -0.5 },
    { x: 2, y: 0.5 },
    { x: 3, y: 0.5 },
    { x: 3, y: -0.5 },
  ]
  const records: AnyCircuitElement[] = [
    {
      type: "pcb_solder_paste",
      pcb_solder_paste_id: "left",
      pcb_smtpad_id: "exposed",
      shape: "polygon",
      points: left,
      layer: "top",
    },
    {
      type: "pcb_smtpad",
      pcb_smtpad_id: "exposed",
      shape: "rect",
      x: 1,
      y: 0,
      width: 6,
      height: 3,
      layer: "top",
      port_hints: ["1"],
    },
    {
      type: "pcb_solder_paste",
      pcb_solder_paste_id: "right",
      pcb_smtpad_id: "exposed",
      shape: "polygon",
      points: right,
      holes: [hole],
      layer: "top",
    },
  ]
  const original = structuredClone(records)
  const footprint = new Footprint({})
  footprint.addAll(
    createComponentsFromCircuitJson(
      { componentName: "U1", componentRotation: "0" },
      records,
    ),
  )
  circuit.add(
    <board width={10} height={6} routingDisabled schematicDisabled>
      <chip name="U1" pcbX={-1} />
      <pcbnotetext
        text="U1: two paste windows, one cutout"
        pcbY={2.2}
        fontSize={0.36}
      />
    </board>,
  )
  circuit.selectOne("chip")!.add(footprint)
  circuit.render()
  const [pad] = circuit.db.pcb_smtpad.list()
  expect(pad).toMatchObject({ shape: "rect", x: 0, y: 0, width: 6, height: 3 })
  const paste = circuit.db.pcb_solder_paste.list()
  expect(paste).toHaveLength(2)
  const linked = {
    shape: "polygon",
    layer: "top",
    pcb_smtpad_id: pad.pcb_smtpad_id,
  }
  expect(paste[0]).toMatchObject({
    ...linked,
    points: left.map(({ x, y }) => ({ x: x - 1, y })),
  })
  expect(paste[1]).toMatchObject({
    ...linked,
    points: right.map(({ x, y }) => ({ x: x - 1, y })),
    holes: [hole.map(({ x, y }) => ({ x: x - 1, y }))],
  })
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showSolderPaste: true,
  })

  const importedPad = footprint.children.find(
    (child) => child instanceof SmtPad,
  )!
  importedPad._moveCircuitJsonElements({ deltaX: 1, deltaY: 0 })
  const moved = circuit.db.pcb_solder_paste.list()
  expect(moved[0]).toMatchObject({ ...linked, points: left })
  expect(moved[1]).toMatchObject({ ...linked, points: right, holes: [hole] })
  expect(records).toEqual(original)
})
