import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { AudioJackBreakout } from "./assets/sparkfun-audio-jack-breakout"

test.failing(
  "each identical board in a panel reports its own placement DRC error",
  async () => {
    const { circuit } = getTestFixture()

    // The jack overhangs the board edge, so each copy has one outside-board error
    circuit.add(
      <panel layoutMode="grid" col={1} boardGap="6mm">
        <AudioJackBreakout name="B1" />
        <AudioJackBreakout name="B2" />
      </panel>,
    )

    await circuit.renderUntilSettled()

    expect(circuit).toMatchPcbSnapshot(import.meta.path, {
      shouldDrawErrors: true,
      viewport: { minX: -30, maxX: 30, minY: -22, maxY: 22 },
    })

    expect(circuit.db.pcb_component_outside_board_error.list()).toHaveLength(2)
  },
)
