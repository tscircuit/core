import { expect, test } from "bun:test"
import { fp } from "@tscircuit/footprinter"
import type { PartsEngine } from "@tscircuit/props"
import type { PcbSmtPadRect } from "circuit-json"
import {
  type PickAndPlaceRotationWarning,
  convertCircuitJsonToPickAndPlaceRows,
} from "circuit-json-to-pnp-csv"
import { annotatePickAndPlaceParts } from "tests/fixtures/annotate-pick-and-place-parts"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// The supplier part numbers are footprint strings: the supplier draws each part
// unrotated.
const getSupplierPads = (supplierPartNumber: string) =>
  fp
    .string(supplierPartNumber)
    .circuitJson()
    .filter((element) => element.type === "pcb_smtpad") as PcbSmtPadRect[]

/**
 * `pcb_component.pin1_location` is copied from the words inside
 * `pin1location(side,alignment)`. Footprinter accepts two names for a pad in a
 * corner, so the words can name the mirrored location, or for a two-pad part a
 * location that is a quarter turn away, while the pads are placed correctly.
 * The pick-and-place rotation is computed from that name, so the machine puts
 * the part next to its pads.
 */
test("repro: pin1_location copies the pin1location(...) words instead of where pin 1 is", async () => {
  const partsEngine: PartsEngine = {
    findPart: () => ({}),
    fetchPartCircuitJson: ({ supplierPartNumber }) =>
      getSupplierPads(supplierPartNumber!),
  }
  const { circuit } = getTestFixture({ platform: { partsEngine } })

  circuit.add(
    <board width="44mm" height="18mm" routingDisabled>
      <chip
        name="U1"
        pcbX={-15}
        footprint="sot23_5_pin1location(leftside,bottom)"
        supplierPartNumbers={{ jlcpcb: ["sot23_5"] }}
      />
      <chip
        name="U2"
        pcbX={-5}
        footprint="sot23_5_pin1location(rightside,top)"
        supplierPartNumbers={{ jlcpcb: ["sot23_5"] }}
      />
      <chip
        name="U3"
        pcbX={5}
        footprint="sot23_5_pin1location(bottomside,right)"
        supplierPartNumbers={{ jlcpcb: ["sot23_5"] }}
      />
      <diode
        name="D1"
        pcbX={15}
        footprint="sod123_pin1location(rightside,top)"
        supplierPartNumbers={{ jlcpcb: ["sod123"] }}
      />
      <pcbnotetext
        text="White: the part where the pick-and-place file puts it"
        pcbY={7.4}
        fontSize={1}
      />
      <pcbnotetext text="It must cover the red pads" pcbY={5.9} fontSize={1} />
      <pcbnotetext
        text="pads: bottomside_left"
        pcbX={-15}
        pcbY={-4.4}
        fontSize={0.7}
      />
      <pcbnotetext
        text="pads: topside_right"
        pcbX={-5}
        pcbY={-4.4}
        fontSize={0.7}
      />
      <pcbnotetext
        text="pads: rightside_bottom"
        pcbX={5}
        pcbY={-4.4}
        fontSize={0.7}
      />
      <pcbnotetext
        text="pads: bottomside_right"
        pcbX={15}
        pcbY={-4.4}
        fontSize={0.7}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  // BUG: these are the words from the footprint strings. Expected, from the
  // pads: bottomside_left, topside_right, rightside_bottom, bottomside_right.
  expect(
    circuit.db.pcb_component.list().map((component) => component.pin1_location),
  ).toEqual([
    "leftside_bottom",
    "rightside_top",
    "bottomside_right",
    "rightside_top",
  ])

  const rotationWarnings: PickAndPlaceRotationWarning[] = []
  const pickAndPlaceRows = convertCircuitJsonToPickAndPlaceRows(
    circuit.getCircuitJson(),
    {
      supplier: "jlcpcb",
      onRotationWarning: (warning) => rotationWarnings.push(warning),
    },
  )

  // BUG: the chips get the PCB rotation because their names look mirrored, and
  // the diode gets a wrong rotation without a warning.
  // Expected [90, 270, 180, 180] and no warnings.
  expect(pickAndPlaceRows.map((row) => row.rotation)).toEqual([0, 0, 0, 270])
  expect(
    rotationWarnings.map(({ designator, reason }) => `${designator} ${reason}`),
  ).toEqual([
    "U1 incompatible_pin1_locations",
    "U2 incompatible_pin1_locations",
    "U3 incompatible_pin1_locations",
  ])

  for (const component of circuit.db.pcb_component.list()) {
    circuit.db.pcb_note_text.insert({
      text: `stored: ${component.pin1_location}`,
      anchor_position: { x: component.center.x, y: -5.6 },
      anchor_alignment: "center",
      layer: "top",
      font: "tscircuit2024",
      font_size: 0.7,
    })
  }
  for (const pickAndPlaceRow of pickAndPlaceRows) {
    circuit.db.pcb_note_text.insert({
      text: `rotation: ${pickAndPlaceRow.rotation}`,
      anchor_position: { x: pickAndPlaceRow.mid_x, y: -6.8 },
      anchor_alignment: "center",
      layer: "top",
      font: "tscircuit2024",
      font_size: 0.7,
    })
  }
  annotatePickAndPlaceParts(circuit, { pickAndPlaceRows, getSupplierPads })
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
