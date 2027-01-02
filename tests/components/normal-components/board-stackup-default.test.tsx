import { expect, test } from "bun:test"
import { jlc0216Stackup } from "@tscircuit/jlcpcb-manufacturing-specs"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a plain board emits the two-layer 1.6 mm stackup", async () => {
  const { circuit } = getTestFixture()
  circuit.add(<board />)
  await circuit.renderUntilSettled()

  const [board] = circuit.db.pcb_board.list()
  expect(board).toMatchObject({ num_layers: 2, thickness: 1.6 })
  expect(circuit.db.pcb_stackup.list()).toMatchObject([
    {
      pcb_board_id: board!.pcb_board_id,
      layers: jlc0216Stackup.layers,
    },
  ])
})
