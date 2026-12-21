import { expect, test } from "bun:test"
import { datasheet as ds } from "lib"
import { getTestFixture } from "../../fixtures/get-test-fixture"

test("a datasheet resolves forward references and stores plot data in separate records", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <ds.document
      part="NE555"
      title="Precision timer"
      revision="A"
      date="2026-12-06"
    >
      <ds.contents />
      <ds.section name="reset" title="Reset input">
        <ds.p>
          See <ds.ref to="supply" /> for the supply range.
        </ds.p>
        <ds.table
          name="supply"
          caption="Operating conditions"
          columns={["Parameter", "Min", "Max", "Unit"]}
          rows={[["Supply voltage", 4.5, 16, "V"]]}
        />
        <ds.plot
          name="charge"
          caption="Capacitor charge"
          xAxis={{ label: "Time (ms)" }}
          yAxis={{ label: "Voltage (V)", domain: [0, 5] }}
          series={[
            {
              name: "VOUT",
              points: [
                [0, 0],
                [1, 3.16],
                [2, 4.32],
                [3, 4.75],
              ],
            },
          ]}
        />
      </ds.section>
    </ds.document>,
  )
  await circuit.renderUntilSettled()
  const rows = circuit.getCircuitJson()
  const paragraph = circuit.db.datasheet_block_paragraph.list()[0]!
  const runs = circuit.db.datasheet_block_text_run.list({
    parent_datasheet_block_id: paragraph.datasheet_block_paragraph_id,
  })
  expect(runs.map((r) => r.text)).toEqual([
    "See ",
    "Table 1",
    " for the supply range.",
  ])
  const table = circuit.db.datasheet_block_table.list()[0]!
  expect(runs[1]).toMatchObject({
    format: "ref",
    target_datasheet_block_id: table.datasheet_block_table_id,
  })
  expect(table.columns).toEqual(["Parameter", "Min", "Max", "Unit"])
  expect(
    circuit.db.datasheet_block_table_row.list({
      parent_datasheet_block_id: table.datasheet_block_table_id,
    })[0]?.cells,
  ).toEqual(["Supply voltage", 4.5, 16, "V"])
  const plot = circuit.db.datasheet_block_plot.list()[0]!
  expect(plot.y_domain).toEqual([0, 5])
  expect(
    circuit.db.datasheet_block_plot_series.list({
      parent_datasheet_block_id: plot.datasheet_block_plot_id,
    })[0],
  ).toMatchObject({ x_values: [0, 1, 2, 3], y_values: [0, 3.16, 4.32, 4.75] })
  expect(
    rows.some((row) => "content" in row && "datasheet_document_id" in row),
  ).toBe(false)
  const contents = circuit.db.datasheet_block_contents_entry.list()
  expect(contents).toMatchObject([{ title: "Reset input", number: "1" }])
})
