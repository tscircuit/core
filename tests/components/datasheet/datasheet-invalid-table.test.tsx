import { expect, test } from "bun:test"
import { datasheet as ds } from "lib"
import { getTestFixture } from "../../fixtures/get-test-fixture"

test("an invalid table reports its name and the field rejected by props", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <ds.document part="U1" title="Limits" revision="A" date="2026-12-06">
      <ds.table
        name="supply"
        columns={["Parameter", "Max"]}
        widths={[1]}
        rows={[["Supply voltage", 5]]}
      />
    </ds.document>,
  )
  expect(() => circuit.render()).toThrow(
    'Invalid props for datasheet.table "supply": widths (Supply one weight per column)',
  )
  expect(circuit.db.datasheet_document.list()).toHaveLength(0)
})
