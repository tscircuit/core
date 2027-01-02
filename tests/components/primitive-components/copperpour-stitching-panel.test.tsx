import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("stitching uses the four-layer board in a mixed panel", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <panel
      width={40}
      height={20}
      layoutMode="grid"
      boardGap={2}
      edgePadding={2}
    >
      <board width={10} height={10} layers={2} />
      <board width={10} height={10} layers={4} enableViaStitching>
        <net name="GND" isGroundNet />
        <net name="V3V3" isPowerNet />
        <copperpour connectsTo="net.GND" layer="top" />
        {/* The second board is centered at x=5 mm. Cover its left half. */}
        <copperpour
          connectsTo="net.V3V3"
          layer="inner1"
          outline={[
            { x: 0, y: -5 },
            { x: 5, y: -5 },
            { x: 5, y: 5 },
            { x: 0, y: 5 },
          ]}
        />
        <copperpour connectsTo="net.GND" layer="bottom" />
      </board>
    </panel>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_board.list().map((board) => board.num_layers)).toEqual([
    2, 4,
  ])
  expect(circuit.db.pcb_copper_pour.list().map((pour) => pour.layer)).toEqual(
    expect.arrayContaining(["top", "inner1", "bottom"]),
  )
  const vias = circuit.db.pcb_via.list()
  expect(vias.length).toBeGreaterThan(0)
  for (const via of vias) {
    expect(via.x - via.outer_diameter / 2).toBeGreaterThanOrEqual(5.2)
    expect(via.layers).toEqual(["top", "inner1", "inner2", "bottom"])
  }
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    layer: "inner1",
  })
})
