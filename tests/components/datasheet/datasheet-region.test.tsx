import { expect, test } from "bun:test"
import { datasheet as ds } from "lib"
import { getTestFixture } from "../../fixtures/get-test-fixture"

test("a positioned section has its own region and keeps its code as literal text", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <ds.document part="U1" title="Startup" revision="A" date="2026-12-06">
      <ds.header title="Quick start" />
      <ds.section name="setup" title="Setup" region={{ minX: 30, minY: 80 }}>
        <ds.code>{"set(EN, 1)"}</ds.code>
      </ds.section>
    </ds.document>,
  )
  circuit.render()
  const [region] = circuit.db.datasheet_block_region.list()
  const [section] = circuit.db.datasheet_block_section.list()
  expect(region).toMatchObject({ min_x: 30, min_y: 80, order: 1 })
  expect(section).toMatchObject({
    name: "setup",
    start: "flow",
    parent_datasheet_block_id: region!.datasheet_block_region_id,
    order: 0,
  })
  expect(circuit.db.datasheet_block_code.list()[0]).toMatchObject({
    parent_datasheet_block_id: section!.datasheet_block_section_id,
    text: "set(EN, 1)",
  })
})
