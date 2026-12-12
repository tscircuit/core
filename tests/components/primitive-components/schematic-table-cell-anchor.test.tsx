import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("schematic table cell centers follow the table anchor", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="10mm" height="10mm">
      <schematictable schX={0} schY={0} anchor="bottom_right">
        <schematicrow>
          <schematiccell>AB</schematiccell>
          <schematiccell>CD</schematiccell>
        </schematicrow>
      </schematictable>
      <schematictable schX={5} schY={0}>
        <schematicrow>
          <schematiccell>EF</schematiccell>
          <schematiccell>GH</schematiccell>
        </schematicrow>
      </schematictable>
    </board>,
  )
  circuit.render()

  const centers = circuit.db.schematic_table_cell
    .list()
    .map((cell) => [cell.text, cell.center.x, cell.center.y])
  expect(centers).toEqual([
    ["AB", -1.5, 0.5],
    ["CD", -0.5, 0.5],
    ["EF", 4.5, 0],
    ["GH", 5.5, 0],
  ])
})
