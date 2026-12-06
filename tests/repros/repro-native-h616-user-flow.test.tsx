import { expect, test } from "bun:test"
import H616 from "@tscircuit/core-ddr-benchmark/user-circuits/h616"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("native H616 routes without rejecting a forward grid bend", async (): Promise<void> => {
  const { circuit } = getTestFixture()
  circuit.add(<H616 />)
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(circuit.db.pcb_port_not_connected_error.list()).toEqual([])
  await expect(circuit.db.toArray()).toMatchPcbSnapshot(import.meta.path, {
    backgroundColor: "white",
    viewport: { minX: -12, minY: 1, maxX: 12, maxY: 19 },
  })
}, 120_000)
