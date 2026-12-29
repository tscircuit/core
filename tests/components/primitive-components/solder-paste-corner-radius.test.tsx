import { expect, test } from "bun:test"
import { Board } from "lib/components"
import { SolderPaste } from "lib/components/primitive-components/SolderPaste"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("SolderPaste preserves cornerRadius on rect and rotated_rect render", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width={12} height={8} routingDisabled schematicDisabled>
      <chip
        name="U1"
        footprint={
          <footprint>
            <solderpaste
              shape="rect"
              width={1.2}
              height={0.8}
              pcbX={-2}
              pcbY={0}
              cornerRadius={0.15}
            />
            <solderpaste
              shape="rect"
              width={1.2}
              height={0.8}
              pcbX={0}
              pcbY={0}
              pcbRotation={45}
              cornerRadius="0.1mm"
            />
            <solderpaste
              shape="rect"
              width={1.2}
              height={0.8}
              pcbX={2}
              pcbY={0}
            />
          </footprint>
        }
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const pastes = circuit.db.pcb_solder_paste
    .list()
    .filter((p) => p.shape === "rect" || p.shape === "rotated_rect")
    .sort((a, b) => a.x - b.x)
  expect(pastes).toHaveLength(3)

  expect(pastes[0]).toMatchObject({
    shape: "rect",
    width: 1.2,
    height: 0.8,
    corner_radius: 0.15,
  })
  expect(pastes[1]).toMatchObject({
    shape: "rotated_rect",
    width: 1.2,
    height: 0.8,
    ccw_rotation: 45,
    corner_radius: 0.1,
  })
  expect(
    (pastes[2] as { corner_radius?: number }).corner_radius,
  ).toBeUndefined()
})

test("SolderPaste.fromCircuitJson preserves corner_radius for rect and rotated_rect", async () => {
  const { circuit } = getTestFixture()

  const rectPaste = SolderPaste.fromCircuitJson({
    type: "pcb_solder_paste",
    pcb_solder_paste_id: "sp_rect",
    shape: "rect",
    x: -1.5,
    y: 0,
    width: 1.2,
    height: 0.8,
    corner_radius: 0.2,
    layer: "top",
  })

  const rotatedRectPaste = SolderPaste.fromCircuitJson({
    type: "pcb_solder_paste",
    pcb_solder_paste_id: "sp_rot",
    shape: "rotated_rect",
    x: 1.5,
    y: 0,
    width: 1.2,
    height: 0.8,
    corner_radius: 0.12,
    ccw_rotation: 30,
    layer: "top",
  })

  const board = new Board({
    width: 10,
    height: 6,
    routingDisabled: true,
    schematicDisabled: true,
  })
  board.add(rectPaste)
  board.add(rotatedRectPaste)
  circuit.add(board)

  await circuit.renderUntilSettled()

  const pastes = circuit.db.pcb_solder_paste
    .list()
    .filter((p) => p.shape === "rect" || p.shape === "rotated_rect")
    .sort((a, b) => a.x - b.x)
  expect(pastes).toHaveLength(2)

  expect(pastes[0]).toMatchObject({
    shape: "rect",
    width: 1.2,
    height: 0.8,
    corner_radius: 0.2,
  })
  expect(pastes[1]).toMatchObject({
    shape: "rotated_rect",
    width: 1.2,
    height: 0.8,
    corner_radius: 0.12,
  })
  expect((pastes[1] as { ccw_rotation?: number }).ccw_rotation).toBeCloseTo(30)
})
