import { beforeAll, expect, test } from "bun:test"
import { Board } from "lib/components/normal-components/Board/Board"
import { createComponentsFromCircuitJson } from "lib/utils/createComponentsFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const { circuit } = getTestFixture()

beforeAll(async () => {
  const board = new Board({
    width: 12,
    height: 7,
    routingDisabled: true,
    schematicDisabled: true,
  })
  board.add(
    <pcbnotetext
      text="Imported top 0.4mm / rotated bottom 0.25mm"
      pcbY={-2}
      fontSize={0.45}
    />,
  )
  const primitives = createComponentsFromCircuitJson(
    { componentName: "Stencil", componentRotation: "0deg" },
    [
      {
        type: "pcb_solder_paste",
        pcb_solder_paste_id: "source_rect",
        shape: "rect",
        layer: "top",
        x: -2,
        y: 0,
        width: 2,
        height: 1.4,
        corner_radius: 0.4,
      },
      {
        type: "pcb_solder_paste",
        pcb_solder_paste_id: "source_rotated",
        shape: "rotated_rect",
        layer: "bottom",
        x: 2,
        y: 0,
        width: 2,
        height: 1.4,
        corner_radius: 0.25,
        ccw_rotation: 30,
      },
    ],
  )
  for (const primitive of primitives) board.add(primitive)
  circuit.add(board)
  await circuit.renderUntilSettled()
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showSolderPaste: true,
  })
})

test("imported rectangular paste keeps its corner radius on both layers", () => {
  const [rectangle, rotated] = circuit.db.pcb_solder_paste.list()
  expect(rectangle).toMatchObject({
    shape: "rect",
    layer: "top",
    corner_radius: 0.4,
  })
  expect(rotated).toMatchObject({
    shape: "rotated_rect",
    layer: "bottom",
    corner_radius: 0.25,
  })
  expect(Reflect.get(rotated!, "ccw_rotation")).toBeCloseTo(30, 8)
})
