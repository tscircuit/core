import { expect, test } from "bun:test"
import { datasheet as ds } from "lib"
import { getTestFixture } from "../../fixtures/get-test-fixture"

test("a table owns its rows and column groups across updates and removal", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <ds.document
      part="U1"
      title="Electrical limits"
      revision="A"
      date="2026-12-06"
    >
      <ds.table
        name="inputs"
        columns={["Pin", "Min"]}
        rows={[
          ["EN", 0],
          ["SEL", 1],
        ]}
        groups={[{ title: "Inputs", span: 2 }]}
      />
      <ds.table
        name="outputs"
        columns={["Pin", "Max"]}
        rows={[["OUT", 5]]}
        groups={[{ title: "Outputs", span: 2 }]}
      />
    </ds.document>,
  )
  circuit.render()
  const { db } = circuit
  const outputs = db.datasheet_block_table.getWhere({ name: "outputs" })!
  const inputs = circuit.selectOne(".inputs")!
  inputs.setProps({ ...inputs.props, rows: [["EN", 1]] })
  circuit.render()
  expect(
    db.datasheet_block_table_row.list().map((row) => row.cells),
  ).toContainEqual(["EN", 1])
  expect(db.datasheet_block_table_row.list()).toHaveLength(2)

  expect(db.datasheet_block_table.get(outputs.datasheet_block_table_id)).toBe(
    outputs,
  )

  inputs.shouldBeRemoved = true
  circuit.render()
  expect(db.datasheet_block_table.list().map((table) => table.name)).toEqual([
    "outputs",
  ])
  expect(db.datasheet_block_table_row.list().map((row) => row.cells)).toEqual([
    ["OUT", 5],
  ])
  expect(
    db.datasheet_block_table_column_group.list().map((group) => group.title),
  ).toEqual(["Outputs"])
})
