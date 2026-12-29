import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { AudioJackBreakout } from "./assets/sparkfun-audio-jack-breakout"
import { Temt6000Breakout } from "./assets/sparkfun-temt6000-breakout"

test.failing(
  "panel grid reports when row and col cannot fit every board",
  async () => {
    const { circuit } = getTestFixture()

    circuit.add(
      <panel width="60mm" height="40mm" layoutMode="grid" row={1} col={1}>
        <AudioJackBreakout name="B1" />
        <Temt6000Breakout name="B2" />
      </panel>,
    )

    await circuit.renderUntilSettled()

    expect(circuit).toMatchPcbSnapshot(import.meta.path)

    expect(circuit.db.pcb_panelization_placement_error.list()).toHaveLength(1)
  },
)
