import { expect, test } from "bun:test"
import { datasheet as ds } from "lib"
import { getTestFixture } from "../../fixtures/get-test-fixture"

test("named blocks and links are scoped to their document", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <ds.document
      name="first"
      part="A"
      title="First part"
      revision="A"
      date="2026-12-06"
    >
      <ds.section name="ratings" title="First part ratings">
        <ds.p>
          <ds.ref to="ratings" />
        </ds.p>
      </ds.section>
    </ds.document>,
  )
  circuit.add(
    <ds.document
      name="second"
      part="B"
      title="Second part"
      revision="B"
      date="2026-12-06"
    >
      <ds.page paperSize="a4_landscape">
        <ds.region minX={40} minY={120} width={420}>
          <ds.section name="ratings" title="Second part ratings">
            <ds.p>
              <ds.ref to="ratings" />
            </ds.p>
          </ds.section>
        </ds.region>
      </ds.page>
    </ds.document>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.datasheet_document.list()).toHaveLength(2)
  const document = circuit.db.datasheet_document.list()[1]!
  const section = circuit.db.datasheet_block_section.list({
    datasheet_document_id: document.datasheet_document_id,
  })[0]!
  const svg = await circuit.getSvg({
    view: "datasheet",
    datasheetDocumentId: document.datasheet_document_id,
  })
  expect(svg).toContain('<title id="page-title">Second part — 1 / 1</title>')
  const second = circuit.db.datasheet_block_text_run.list({
    datasheet_document_id: document.datasheet_document_id,
  })
  expect(second).toHaveLength(1)
  expect(second[0]).toMatchObject({
    format: "ref",
    target_datasheet_block_id: section.datasheet_block_section_id,
  })
  expect(svg).not.toContain("First part")
  expect(svg).toContain('viewBox="0 0 841.89 595.28"')
})
