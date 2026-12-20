import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import Ddr3FpgaBoard from "./fixtures/ddr3-fpga-board.fixture"

// Routing this board takes minutes (10 to 20, depending on the machine), and
// CI jobs here may run for at most 15 minutes. Opt in with
// TEST_DDR3_FPGA_BOARD=1.
const boardTest = test.skipIf(process.env.TEST_DDR3_FPGA_BOARD === undefined)

boardTest(
  "routes the six-layer DDR3 FPGA board with its DDR timing limits",
  async () => {
    const { circuit } = getTestFixture()
    circuit.add(<Ddr3FpgaBoard />)
    await circuit.renderUntilSettled()
    expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
    await expect(circuit).toMatchPcbSnapshot(import.meta.path)
  },
  1_800_000,
)
