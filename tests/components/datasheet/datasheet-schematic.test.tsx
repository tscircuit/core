import { expect, test } from "bun:test"
import { datasheet as ds } from "lib"
import { getTestFixture } from "../../fixtures/get-test-fixture"

test("a native TPS2117 schematic includes the chip, nets and a pin-state drawing", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <ds.document
      part="TPS2117"
      title="Manual input selection"
      revision="A"
      date="2026-12-06"
    >
      <ds.schematic
        caption="Input selection"
        alt="PR1 selects between VIN2 and VIN1."
      >
        <chip
          name="U1"
          manufacturerPartNumber="TPS2117"
          pinLabels={{
            pin1: "GND",
            pin2: "VOUT",
            pin3: "VIN1",
            pin4: "PR1",
            pin5: "MODE",
            pin6: "VIN2",
            pin7: "VOUT",
            pin8: "ST",
          }}
          schPinArrangement={{
            leftSide: [3, 4, 5, 6],
            rightSide: [2, 7, 8, 1],
          }}
          internallyConnectedPins={[[2, 7]]}
          schCombineSameNamedPins
        />
        <trace from="U1.VIN1" to="net.VIN1" />
        <trace from="U1.MODE" to="net.VIN1" />
        <trace from="U1.pin2" to="net.OUT" />
        <ds.pinstate
          pin="U1.PR1"
          lowLabel="VIN2"
          highLabel="VIN1"
          color="#b22222"
        />
      </ds.schematic>
    </ds.document>,
  )
  await circuit.renderUntilSettled()
  const rows = circuit.getCircuitJson()
  const figure = circuit.db.datasheet_block_schematic.list()[0]!
  const elements = circuit.db.datasheet_block_schematic_element
    .list({ parent_datasheet_block_id: figure.datasheet_block_schematic_id })
    .map((row) => row.element)
  expect(elements).toContainEqual(
    expect.objectContaining({
      type: "schematic_port",
      display_pin_number: "2,7",
    }),
  )
  expect(elements).toContainEqual(
    expect.objectContaining({
      type: "schematic_text",
      text: "VIN2",
      color: "#b22222",
    }),
  )
  expect(
    rows.some(
      (r) => r.type === "pcb_component" || r.type === "source_component",
    ),
  ).toBe(false)
  expect(await circuit.getSvg({ view: "datasheet" })).toMatchSvgSnapshot(
    import.meta.path,
  )
})
