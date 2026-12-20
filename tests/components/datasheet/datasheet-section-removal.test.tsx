import { expect, test } from "bun:test"
import { datasheet as ds } from "lib"
import { getTestFixture } from "../../fixtures/get-test-fixture"

test("removing a section removes its nested records and renumbers the contents", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <ds.document
      part="U1"
      title="Control inputs"
      revision="A"
      date="2026-12-06"
    >
      <ds.contents />
      <ds.section name="design" title="Design">
        <ds.image src="package.svg" alt="Package" region={{ minY: 56 }} />
      </ds.section>
      <ds.section name="operation" title="Operation" />
    </ds.document>,
  )
  circuit.render()
  const { db } = circuit
  const design = circuit.selectOne(".design")!
  const [region] = db.datasheet_block_region.list()
  expect(db.datasheet_block_image.list()[0].parent_datasheet_block_id).toBe(
    region.datasheet_block_region_id,
  )

  design.shouldBeRemoved = true
  circuit.render()
  expect(db.datasheet_block_image.list()).toHaveLength(0)
  expect(db.datasheet_block_region.list()).toHaveLength(0)
  expect(db.datasheet_block_contents_entry.list()).toMatchObject([
    { title: "Operation", number: "1" },
  ])

  design.shouldBeRemoved = false
  circuit.render()
  expect(db.datasheet_block_image.list()).toHaveLength(1)
  expect(db.datasheet_block_region.list()).toHaveLength(1)
  expect(db.datasheet_block_contents_entry.list()).toMatchObject([
    { title: "Design", number: "1" },
    { title: "Operation", number: "2" },
  ])
})
