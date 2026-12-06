import { expect, test } from "bun:test"
import OrangeCrab from "@tscircuit/core-ddr-benchmark/user-circuits/orangecrab"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("native OrangeCrab user flow stops before routing", async () => {
  const { circuit } = getTestFixture()
  circuit.add(<OrangeCrab />)
  await expect(circuit.renderUntilSettled()).rejects.toThrow(
    "belongs to multiple buses",
  )
  await expect(circuit.db.toArray()).toMatchPcbSnapshot(import.meta.path, {
    backgroundColor: "white",
  })
})
