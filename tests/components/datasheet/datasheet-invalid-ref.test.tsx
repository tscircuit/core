import { expect, test } from "bun:test"
import { datasheet as ds } from "lib"
import { getTestFixture } from "../../fixtures/get-test-fixture"

test("a broken cross-reference rejects the document before insertion", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <ds.document part="U1" title="Input" revision="A" date="2026-12-06">
      <ds.p>
        See <ds.ref to="missing" />.
      </ds.p>
    </ds.document>,
  )
  expect(() => circuit.render()).toThrow("Unknown datasheet reference: missing")
  expect(circuit.db.datasheet_document.list()).toHaveLength(0)
  expect(
    circuit.db.toArray().some((row) => row.type.startsWith("datasheet_block_")),
  ).toBe(false)
})
