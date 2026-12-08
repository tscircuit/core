import { expect, test } from "bun:test"
import ICEPi from "@tscircuit/core-ddr-benchmark/user-circuits/icepi"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("native iCEPi preserves bus copper while routing the remaining clock branches", async (): Promise<void> => {
  const { circuit } = getTestFixture()
  circuit.add(<ICEPi />)
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(circuit.db.pcb_port_not_connected_error.list()).toEqual([])
  await expect(circuit.db.toArray()).toMatchPcbSnapshot(import.meta.path, {
    backgroundColor: "white",
    viewport: { minX: 4, minY: -4, maxX: 29, maxY: 24 },
  })
}, 120_000)
