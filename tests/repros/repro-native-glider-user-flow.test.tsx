import { expect, test } from "bun:test"
import Glider from "@tscircuit/core-ddr-benchmark/user-circuits/glider"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("native Glider keeps the RAM reset reachable after bus routing", async (): Promise<void> => {
  const { circuit } = getTestFixture()
  circuit.add(<Glider />)
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(circuit.db.pcb_port_not_connected_error.list()).toEqual([])
  await expect(circuit.db.toArray()).toMatchPcbSnapshot(import.meta.path, {
    backgroundColor: "white",
    viewport: { minX: -32, minY: -38, maxX: -6, maxY: 8 },
  })
}, 120_000)
