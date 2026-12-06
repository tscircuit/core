import { expect, test } from "bun:test"
import { datasheet as ds } from "lib"
import { getTestFixture } from "../../fixtures/get-test-fixture"

test("a datasheet resolves forward references and plots in a printed document", async () => {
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
  const body = rows.find(
    (r) => r.type === "datasheet_block" && r.content.kind === "paragraph",
  )
  expect(body).toMatchObject({
    content: {
      runs: [
        { kind: "plain", text: "See " },
        {
          kind: "ref",
          text: "Table 1",
          target_datasheet_block_id: "datasheet_document_NE555-named-supply",
        },
        { kind: "plain", text: " for the supply range." },
      ],
    },
  })
  expect(await circuit.getSvg({ view: "datasheet" })).toMatchSvgSnapshot(
    import.meta.path,
  )
})
