import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test.failing(
  "GND stitching spans all four layers and clears the inner power plane",
  async () => {
    const { circuit } = getTestFixture()
    circuit.add(
      <board width={10} height={10} layers={4} enableViaStitching>
        <net name="GND" isGroundNet />
        <net name="V3V3" isPowerNet />
        <copperpour connectsTo="net.GND" layer="top" />
        <copperpour
          connectsTo="net.V3V3"
          layer="inner1"
          outline={[
            { x: -5, y: -5 },
            { x: 0, y: -5 },
            { x: 0, y: 5 },
            { x: -5, y: 5 },
          ]}
        />
        <copperpour connectsTo="net.GND" layer="bottom" />
      </board>,
    )
    await circuit.renderUntilSettled()
    await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
      layer: "inner1",
    })

    expect(
      circuit.db.pcb_copper_pour.list().map((pour) => pour.layer),
    ).toContain("inner1")
    const vias = circuit.db.pcb_via.list()
    expect(vias.length).toBeGreaterThan(0)
    for (const via of vias) {
      // V3V3 ends at x = 0. Keep the entire annulus 0.2 mm beyond it.
      expect(via.x - via.outer_diameter / 2).toBeGreaterThanOrEqual(0.2)
      expect(via.layers).toEqual(["top", "inner1", "inner2", "bottom"])
    }
  },
)
