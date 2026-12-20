import { test, expect } from "bun:test"
import { datasheet as ds } from "lib"
import { getTestFixture } from "../../fixtures/get-test-fixture"

test("an internal pull-down connects to the two real package pins", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <ds.document
      part="U1"
      title="Internal input circuit"
      revision="A"
      date="2026-12-06"
    >
      <ds.schematic
        alt="A 10 kΩ resistor pulls SEL down to GND."
        caption="Input pull-down"
      >
        <chip
          name="U1"
          schWidth={3}
          schHeight={1.6}
          pinLabels={{ pin1: "SEL", pin2: "GND" }}
          schShowInternalCircuit
          internalCircuit={
            <internalcircuit schPackageOutlineStyle="box">
              <resistor
                name="R1"
                resistance="10k"
                connections={{ pin1: "pin.SEL", pin2: "pin.GND" }}
              />
            </internalcircuit>
          }
        />
      </ds.schematic>
    </ds.document>,
  )
  await circuit.renderUntilSettled()
  const figure = circuit.db.datasheet_block_schematic.list()[0]!
  const elements = circuit.db.datasheet_block_schematic_element
    .list({ parent_datasheet_block_id: figure.datasheet_block_schematic_id })
    .map((row) => row.element)
  expect(elements).toContainEqual(
    expect.objectContaining({ type: "schematic_text", text: "R1" }),
  )
  expect(elements).toContainEqual(
    expect.objectContaining({ type: "schematic_text", text: "10kΩ" }),
  )
  expect(elements.filter((r) => r.type === "source_component")).toHaveLength(1)
  const paths = elements.filter((r) => r.type === "schematic_path")
  // Each wire reaches the inner edge of a package pin on the 3-unit-wide chip.
  expect(paths.flatMap((path) => path.points)).toEqual(
    expect.arrayContaining([
      { x: -1.5, y: 0 },
      { x: 1.5, y: 0 },
    ]),
  )
})
