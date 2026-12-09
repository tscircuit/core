import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a 4-layer board keeps its layer count when imported from circuitJson", async () => {
  const { circuit: source } = getTestFixture()
  source.add(<board width={10} height={10} layers={4} />)
  await source.renderUntilSettled()
  const circuitJson = source.getCircuitJson()

  const { circuit: fromBoard } = getTestFixture()
  fromBoard.add(<board circuitJson={circuitJson} />)
  await fromBoard.renderUntilSettled()
  expect(fromBoard.db.pcb_board.list()[0]!.num_layers).toBe(4)

  const { circuit: fromSubcircuit } = getTestFixture()
  fromSubcircuit.add(<subcircuit circuitJson={circuitJson} />)
  await fromSubcircuit.renderUntilSettled()
  expect(fromSubcircuit.db.pcb_board.list()[0]!.num_layers).toBe(4)
})
