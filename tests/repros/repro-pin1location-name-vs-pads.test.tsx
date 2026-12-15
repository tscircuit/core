import { expect, test } from "bun:test"
import { fp } from "@tscircuit/footprinter"
import type { PartsEngine } from "@tscircuit/props"
import {
  type PickAndPlaceRotationWarning,
  convertCircuitJsonToPickAndPlaceRows,
} from "circuit-json-to-pnp-csv"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

/**
 * `pcb_component.pin1_location` is copied from the words inside
 * `pin1location(side,alignment)`. Footprinter accepts two names for a pad in a
 * corner, so the words can name the mirrored location, or for a two-pad part a
 * location that is a quarter turn away, while the pads are placed correctly.
 *
 * The supplier part numbers below are footprint strings: the supplier draws
 * every part with exactly the pads it has on the board, so every pick-and-place
 * rotation must be 0.
 */
test("repro: pin1_location copies the pin1location(...) words instead of where pin 1 is", async () => {
  const partsEngine: PartsEngine = {
    findPart: () => ({}),
    fetchPartCircuitJson: ({ supplierPartNumber }) =>
      fp.string(supplierPartNumber!).circuitJson(),
  }
  const { circuit } = getTestFixture({ platform: { partsEngine } })

  circuit.add(
    <board width="44mm" height="16mm" routingDisabled>
      <chip
        name="U1"
        pcbX={-16}
        footprint="sot23_5_pin1location(leftside,bottom)"
        supplierPartNumbers={{
          jlcpcb: ["sot23_5_pin1location(leftside,bottom)"],
        }}
      />
      <chip
        name="U2"
        pcbX={-8}
        footprint="sot23_5_pin1location(rightside,top)"
        supplierPartNumbers={{
          jlcpcb: ["sot23_5_pin1location(rightside,top)"],
        }}
      />
      <chip
        name="U3"
        pcbX={0}
        footprint="sot23_5_pin1location(topside,left)"
        supplierPartNumbers={{
          jlcpcb: ["sot23_5_pin1location(topside,left)"],
        }}
      />
      <chip
        name="U4"
        pcbX={8}
        footprint="sot23_5_pin1location(bottomside,right)"
        supplierPartNumbers={{
          jlcpcb: ["sot23_5_pin1location(bottomside,right)"],
        }}
      />
      <diode
        name="D1"
        pcbX={16}
        footprint="sod123_pin1location(rightside,top)"
        supplierPartNumbers={{
          jlcpcb: ["sod123_pin1location(rightside,top)"],
        }}
      />
      <pcbnotetext
        text="Supplier pads = board pads, so every pick-and-place rotation must be 0"
        pcbY={6.4}
        fontSize={0.9}
      />
      <pcbnotetext
        text="(leftside,bottom)"
        pcbX={-16}
        pcbY={3.6}
        fontSize={0.6}
      />
      <pcbnotetext text="(rightside,top)" pcbX={-8} pcbY={3.6} fontSize={0.6} />
      <pcbnotetext text="(topside,left)" pcbX={0} pcbY={3.6} fontSize={0.6} />
      <pcbnotetext
        text="(bottomside,right)"
        pcbX={8}
        pcbY={3.6}
        fontSize={0.6}
      />
      <pcbnotetext text="(rightside,top)" pcbX={16} pcbY={3.6} fontSize={0.6} />
      <pcbnotetext
        text="pads: bottomside_left"
        pcbX={-16}
        pcbY={-3.6}
        fontSize={0.6}
      />
      <pcbnotetext
        text="pads: topside_right"
        pcbX={-8}
        pcbY={-3.6}
        fontSize={0.6}
      />
      <pcbnotetext
        text="pads: leftside_top"
        pcbX={0}
        pcbY={-3.6}
        fontSize={0.6}
      />
      <pcbnotetext
        text="pads: rightside_bottom"
        pcbX={8}
        pcbY={-3.6}
        fontSize={0.6}
      />
      <pcbnotetext
        text="pads: bottomside_right"
        pcbX={16}
        pcbY={-3.6}
        fontSize={0.6}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  // BUG: these are the words from the footprint strings. Expected, from the
  // pads: bottomside_left, topside_right, leftside_top, rightside_bottom,
  // bottomside_right.
  expect(
    circuit.db.pcb_component.list().map((component) => component.pin1_location),
  ).toEqual([
    "leftside_bottom",
    "rightside_top",
    "topside_left",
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

  // BUG: the four chips are reported as impossible to verify. Expected [].
  expect(
    rotationWarnings.map(({ designator, reason }) => `${designator} ${reason}`),
  ).toEqual([
    "U1 incompatible_pin1_locations",
    "U2 incompatible_pin1_locations",
    "U3 incompatible_pin1_locations",
    "U4 incompatible_pin1_locations",
  ])

  // BUG: the diode is turned by 90 degrees without any warning.
  // Expected [0, 0, 0, 0, 0].
  expect(pickAndPlaceRows.map((row) => row.rotation)).toEqual([0, 0, 0, 0, 90])

  // Draw what was stored and exported below each part, next to the pads.
  for (const component of circuit.db.pcb_component.list()) {
    circuit.db.pcb_note_text.insert({
      text: `stored: ${component.pin1_location}`,
      anchor_position: { x: component.center.x, y: -4.6 },
      anchor_alignment: "center",
      layer: "top",
      font: "tscircuit2024",
      font_size: 0.6,
    })
  }
  for (const pickAndPlaceRow of pickAndPlaceRows) {
    circuit.db.pcb_note_text.insert({
      text: `rotation: ${pickAndPlaceRow.rotation}`,
      anchor_position: { x: pickAndPlaceRow.mid_x, y: -5.6 },
      anchor_alignment: "center",
      layer: "top",
      font: "tscircuit2024",
      font_size: 0.6,
    })
  }
  for (const { pcb_component_id } of rotationWarnings) {
    circuit.db.pcb_note_text.insert({
      text: "warning: cannot verify",
      anchor_position: {
        x: circuit.db.pcb_component.get(pcb_component_id)!.center.x,
        y: -6.6,
      },
      anchor_alignment: "center",
      layer: "top",
      font: "tscircuit2024",
      font_size: 0.6,
    })
  }
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
