import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { AnalogMuxBreakout } from "./assets/sparkfun-analog-mux-breakout"
import { Tmp102Breakout } from "./assets/sparkfun-tmp102-breakout"

test.failing(
  "each board in a panel reports its own placement DRC error",
  async () => {
    const { circuit } = getTestFixture()

    // On its own the MUX board has two outside-board errors and TMP102 has one.
    // Header courtyards cross the board edge. The JP1 message is identical on both boards.
    circuit.add(
      <panel layoutMode="grid" boardGap="8mm" col={1}>
        <AnalogMuxBreakout name="MUX" />
        <Tmp102Breakout name="TMP102" />
      </panel>,
    )

    await circuit.renderUntilSettled()

    expect(circuit).toMatchPcbSnapshot(import.meta.path, {
      shouldDrawErrors: true,
      showCourtyards: true,
      width: 1000,
      height: 750,
      viewport: { minX: -48, maxX: 48, minY: -37, maxY: 37 },
    })

    expect(circuit.db.pcb_component_outside_board_error.list()).toHaveLength(3)
  },
)
