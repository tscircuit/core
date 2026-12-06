import { expect, test } from "bun:test"
import OrangeCrab from "@tscircuit/core-ddr-benchmark/user-circuits/orangecrab"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("native OrangeCrab routes with coordinated fanout and bus lanes", async () => {
  const { circuit } = getTestFixture()
  circuit.add(<OrangeCrab />)
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(circuit.db.pcb_port_not_connected_error.list()).toEqual([])
  await expect(circuit.db.toArray()).toMatchPcbSnapshot(import.meta.path, {
    backgroundColor: "white",
  })
}, 120_000)
