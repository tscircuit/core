import { expect, test } from "bun:test"
import { datasheet as ds } from "lib"
import { getTestFixture } from "../../fixtures/get-test-fixture"

test("showComponentValues only hides value labels in its own figure", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <ds.document part="U1" title="Pull-up" revision="A" date="2026-12-06">
      <ds.schematic alt="Simplified circuit" showComponentValues={false}>
        <resistor name="R1" resistance="10k" />
      </ds.schematic>
      <ds.schematic alt="Populated circuit">
        <resistor name="R1" resistance="10k" />
      </ds.schematic>
    </ds.document>,
  )
  await circuit.renderUntilSettled()
  const elements = circuit.db.datasheet_block_schematic_element
    .list()
    .map((row) => row.element)
  const symbols = elements.filter((r) => r.type === "schematic_component")
  expect(symbols.map((r) => r.symbol_display_value)).toEqual([
    undefined,
    "10kΩ",
  ])
  const parts = elements.filter((r) => r.type === "source_component")
  expect(parts).toHaveLength(2)
  for (const part of parts)
    expect(part).toMatchObject({ name: "R1", resistance: 10000 })
})
