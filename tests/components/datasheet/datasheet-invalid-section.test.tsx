import { expect, test } from "bun:test"
import { datasheet as ds } from "lib"
import { getTestFixture } from "../../fixtures/get-test-fixture"

test("an unnamed invalid section reports its prop error without a board", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <ds.document part="U1" title="Limits" revision="A" date="2026-12-06">
      <ds.section title="Supply" level={0} />
    </ds.document>,
  )
  expect(() => circuit.render()).toThrow(/datasheet\.section .*level/)
})
