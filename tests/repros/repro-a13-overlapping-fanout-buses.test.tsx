import { expect, test } from "bun:test"
import A13 from "@tscircuit/core-ddr-benchmark/user-circuits/a13"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("A13 byte fanout and an individual length window share one signal", async () => {
  const { circuit } = getTestFixture()
  circuit.add(<A13 />)
  await expect(circuit.renderUntilSettled()).rejects.toThrow(
    "belongs to multiple buses",
  )
})
