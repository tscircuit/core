import { test, expect } from "bun:test"
import { datasheet as ds } from "lib"
import { getTestFixture } from "../../fixtures/get-test-fixture"

test("grouped rows, rich text, links, and list items render from independent records", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <ds.document
      part="U1"
      title="Control inputs"
      revision="A"
      date="2026-12-07"
      logo={{ src: "logo.svg", alt: "Lab mark" }}
      source={{
        code: "REF",
        edition: "B",
        url: "https://example.com/reference",
      }}
    >
      <ds.section name="inputs" title="Inputs">
        <ds.p>
          <strong>Set</strong> the mode.{" "}
          <a href="https://example.com/guide">Guide</a>
        </ds.p>
        <ds.list
          ordered
          items={[{ text: "Select mode", items: ["Assert EN"] }, "Start"]}
        />
        <ds.links
          items={[["Timing reference", "https://example.com/timing"]]}
        />
        <ds.table
          name="limits"
          columns={["Pin", "Limit"]}
          rows={[
            ["EN", 1],
            ["MODE", 2],
          ]}
          groups={[{ title: "Inputs", span: 2 }]}
          rowGroups={[{ start: 1, title: "Digital inputs" }]}
        />
        <ds.header name="limits-row-0" title="Notes" />
      </ds.section>
    </ds.document>,
  )
  await circuit.renderUntilSettled()
  const db = circuit.db
  expect(db.datasheet_document.list()[0]).toMatchObject({
    logo_src: "logo.svg",
    logo_alt: "Lab mark",
    source_code: "REF",
    source_edition: "B",
  })
  const runs = db.datasheet_block_text_run.list()
  expect(runs.map((run) => run.text).join("")).toBe("Set the mode. Guide")
  expect(runs[0]?.format).toBe("strong")
  expect(runs.at(-1)).toMatchObject({
    format: "link",
    href: "https://example.com/guide",
  })
  expect(
    db.datasheet_block_list_item.list().map((r) => [r.level, r.text]),
  ).toEqual([
    [0, "Select mode"],
    [1, "Assert EN"],
    [0, "Start"],
  ])
  expect(db.datasheet_block_link.list()[0]?.href).toBe(
    "https://example.com/timing",
  )
  const [table] = db.datasheet_block_table.list()
  const parent = { parent_datasheet_block_id: table!.datasheet_block_table_id }
  expect(db.datasheet_block_table_column_group.list(parent)[0]).toMatchObject({
    title: "Inputs",
    span: 2,
  })
  expect(db.datasheet_block_table_row.list(parent)[1]).toMatchObject({
    cells: ["MODE", 2],
    group_title: "Digital inputs",
  })
  const svg = await circuit.getSvg({ view: "datasheet" })
  const printedText = svg.replace(/<[^>]+>/g, "")
  for (const value of ["Lab mark", "Digital inputs", "Assert EN", "Notes"])
    expect(printedText).toContain(value)
  expect(svg).toContain('href="https://example.com/guide"')
})
