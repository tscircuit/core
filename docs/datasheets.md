# Authoring a datasheet

```tsx
import { datasheet as ds } from "tscircuit"

export default () => (
  <ds.document part="NE555" title="Precision timer" revision="A" date="2026-12-06">
    <ds.contents />
    <ds.section title="Reset input">
      <ds.p>See <ds.ref to="supply" /> for the supply range.</ds.p>
      <ds.table name="supply" caption="Operating conditions"
        columns={["Parameter", "Min", "Max", "Unit"]}
        rows={[["Supply voltage", 4.5, 16, "V"]]} />
      <ds.schematic alt="R1 pulls RESET up to VCC." caption="Reset pull-up">
        <resistor name="R1" resistance="10k" />
        <trace from="R1.pin1" to="net.VCC" />
        <trace from="R1.pin2" to="net.RESET" />
      </ds.schematic>
    </ds.section>
  </ds.document>
)
```

Add the JSX to a `Circuit` and call `await circuit.renderUntilSettled()` to obtain the document, ordered blocks, and resolved schematic figures in `circuit.getCircuitJson()`. Each `ds.table` emits a `datasheet_block_table` and individual `datasheet_block_table_row` records linked by parent ID. Each figure compiles in its own electrical scope. Component names can be reused between figures or in the surrounding board.

`await circuit.getSvg({ view: "datasheet" })` renders the first physical page. Use `pageIndex` to select another page and `datasheetDocumentId` to select a document from a mixed circuit. For all pages, pass the resulting Circuit JSON to `convertCircuitJsonToDatasheetSvgs` in `circuit-to-svg`.

Regions use print points measured from the top-left corner. A document inherits no logo. Supply `logo={{ src, alt }}` on `ds.document` to brand the running header. The [props proposal](https://github.com/tscircuit/props/blob/main/docs/proposals/datasheet.md) lists elements and includes examples for pin states, internal circuits, plots, and grouped tables.
