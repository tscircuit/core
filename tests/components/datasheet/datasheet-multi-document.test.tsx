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
  const svg = await circuit.getSvg({
    view: "datasheet",
    datasheetDocumentId: "datasheet_document_second",
  })
  expect(svg).toContain('<title id="page-title">Second part — 1 / 1</title>')
  const second = circuit.db.datasheet_block.list({
    datasheet_document_id: "datasheet_document_second",
  })
  expect(
    second.find((b) => b.content.kind === "paragraph")?.content,
  ).toMatchObject({
    runs: [
      {
        kind: "ref",
        target_datasheet_block_id: "datasheet_document_second-named-ratings",
      },
    ],
  })
  expect(svg).not.toContain("First part")
  expect(svg).toMatchSvgSnapshot(import.meta.path)
})
