import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { AudioJackBreakout } from "./assets/sparkfun-audio-jack-breakout"

test.failing(
  "panel grid reports when it exceeds the explicit panel size",
  async () => {
    const { circuit } = getTestFixture()

    circuit.add(
      <panel width="30mm" height="30mm" layoutMode="grid" col={1}>
        <AudioJackBreakout name="B1" />
        <AudioJackBreakout name="B2" />
        <AudioJackBreakout name="B3" />
      </panel>,
    )

    await circuit.renderUntilSettled()

    // Widen the view so boards outside the 30mm panel are not cropped
    expect(circuit).toMatchPcbSnapshot(import.meta.path, {
      viewport: { minX: -36, maxX: 36, minY: -32, maxY: 32 },
    })

    expect(
      circuit.db.pcb_panelization_placement_error
        .list()
        .map((error) => error.message),
    ).toEqual(["Panel grid height 49.72 mm exceeds the panel height 30 mm"])
  },
)
