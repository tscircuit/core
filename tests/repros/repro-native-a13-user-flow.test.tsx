import { expect, test } from "bun:test"
import A13 from "@tscircuit/core-ddr-benchmark/user-circuits/a13"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("native A13 routes length-only pairs with the complete bus", async (): Promise<void> => {
  const { circuit } = getTestFixture()
  circuit.add(<A13 />)
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(circuit.db.pcb_port_not_connected_error.list()).toEqual([])
  await expect(circuit.db.toArray()).toMatchPcbSnapshot(import.meta.path, {
    backgroundColor: "white",
    viewport: { minX: -10, minY: -17, maxX: 20, maxY: 14 },
  })
}, 120_000)
