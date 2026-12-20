import { expect, test } from "bun:test"
import { datasheet as ds } from "lib"
import { getTestFixture } from "../../fixtures/get-test-fixture"

test("hiding component values applies to internal and external symbols", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <ds.document part="U1" title="Input filter" revision="A" date="2026-12-06">
      <ds.schematic
        alt="External capacitor and internal pull-down"
        showComponentValues={false}
      >
        <chip
          name="U1"
          schX={0}
          schY={0}
          schWidth={3}
          schHeight={1.6}
          pinLabels={{ pin1: "SEL", pin2: "GND" }}
          schShowInternalCircuit
          internalCircuit={
            <internalcircuit schPackageOutlineStyle="pins_only">
              <resistor
                name="R1"
                resistance="10k"
                connections={{ pin1: "pin.SEL", pin2: "pin.GND" }}
              />
            </internalcircuit>
          }
        />
        <capacitor
          name="C1"
          capacitance="10nF"
          schX={-3}
          schY={0}
          schRotation="90deg"
        />
        <trace from="C1.pin2" to="U1.SEL" />
        <trace from="C1.pin1" to="net.GND" />
        <trace from="U1.GND" to="net.GND" />
      </ds.schematic>
    </ds.document>,
  )
  await circuit.renderUntilSettled()
  const elements = circuit.db.datasheet_block_schematic_element
    .list()
    .map((row) => row.element)
  const labels = elements
    .filter((r) => r.type === "schematic_text")
    .map((r) => r.text)
  expect(labels).toContain("R1")
  expect(labels).not.toContain("10kΩ")
  const symbols = elements.filter((r) => r.type === "schematic_component")
  expect(symbols).toHaveLength(2)
  for (const symbol of symbols)
    expect(symbol.symbol_display_value).toBeUndefined()
  expect(await circuit.getSvg({ view: "datasheet" })).toMatchSvgSnapshot(
    import.meta.path,
  )
})
