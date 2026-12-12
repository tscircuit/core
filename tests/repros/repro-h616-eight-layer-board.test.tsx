import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import H616EightLayerBoard from "./fixtures/h616-eight-layer-board.fixture"

// Routing this board takes minutes (7 to 20 once every phase routes, depending
// on the machine), and CI jobs here may run for at most 15 minutes. Opt in
// with TEST_H616_EIGHT_LAYER_BOARD=1.
const boardTest = test.skipIf(
  process.env.TEST_H616_EIGHT_LAYER_BOARD === undefined,
)

boardTest(
  "routes the eight-layer H616 board with its DDR timing limits",
  async () => {
    const { circuit } = getTestFixture()
    circuit.add(<H616EightLayerBoard />)
    await circuit.renderUntilSettled()
    expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
    await expect(circuit).toMatchPcbSnapshot(import.meta.path)
  },
  1_800_000,
)
