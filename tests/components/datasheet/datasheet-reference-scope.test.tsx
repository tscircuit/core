import { expect, test } from "bun:test"
import { datasheet as ds } from "lib"
import { getTestFixture } from "../../fixtures/get-test-fixture"

test("punctuation in section names cannot alias another document's links", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <ds.document
      name="A"
      part="A"
      title="Inputs"
      date="2026-12-06"
      revision="A"
    >
      <ds.section name="input-named-test" title="Input test">
        <ds.p>
          <ds.ref to="input-named-test" />
        </ds.p>
      </ds.section>
    </ds.document>,
  )
  circuit.add(
    <ds.document
      name="A-named-input"
      part="B"
      title="Outputs"
      date="2026-12-06"
      revision="A"
    >
      <ds.section name="test" title="Output test">
        <ds.p>
          <ds.ref to="test" />
        </ds.p>
      </ds.section>
    </ds.document>,
  )
  circuit.render()
  const { db } = circuit
  const references = db.datasheet_block_text_run
    .list()
    .filter((run) => run.format === "ref")
  expect(references).toHaveLength(2)
  for (const run of references) {
    const target = db.datasheet_block_section.get(run.target_datasheet_block_id)
    expect(target?.datasheet_document_id).toBe(run.datasheet_document_id)
  }
})
