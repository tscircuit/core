import { expect, test } from "bun:test"
import { datasheet as ds } from "lib"
import { getTestFixture } from "../../fixtures/get-test-fixture"

test("explicit and nested heading levels share one sequence in the contents and references", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <ds.document part="U1" title="Operation" revision="A" date="2026-12-06">
      <ds.contents />
      <ds.section title="Features">
        <ds.section title="Inputs">
          <ds.section level={2} title="Selection" />
        </ds.section>
        <ds.section name="outputs" title="Outputs" />
      </ds.section>
      <ds.section title="Applications">
        <ds.p>
          See <ds.ref to="outputs" />.
        </ds.p>
      </ds.section>
    </ds.document>,
  )
  circuit.render()
  const entries = circuit.db.datasheet_block_contents_entry.list()
  expect(entries.map((entry) => entry.number)).toEqual([
    "1",
    "1.1",
    "1.2",
    "1.3",
    "2",
  ])
  expect(circuit.db.datasheet_block_text_run.list()).toContainEqual(
    expect.objectContaining({ format: "ref", text: "Section 1.3" }),
  )
})
