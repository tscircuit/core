import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const PAD_CORNER_RADIUS = 0.4

// core#4800: paste generated under a rounded pad should keep rounded corners.
test("solder paste under rounded rect pads keeps rounded corners", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={8} height={5}>
      <smtpad
        shape="rect"
        width={2}
        height={1.5}
        cornerRadius={PAD_CORNER_RADIUS}
        pcbX={-2}
        portHints={[]}
      />
      <smtpad
        shape="rotated_rect"
        width={2}
        height={1.5}
        cornerRadius={PAD_CORNER_RADIUS}
        ccwRotation={30}
        pcbX={2}
        portHints={[]}
      />
      <pcbnotetext
        text="Rounded pads: paste should keep rounded corners"
        pcbY={2}
        fontSize={0.25}
      />
    </board>,
  )
  circuit.render()

  expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showSolderPaste: true,
  })
  expect(circuit.db.pcb_solder_paste.list()).toMatchInlineSnapshot(`
    [
      {
        "corner_radius": 0.27999999999999997,
        "height": 1.0499999999999998,
        "layer": "top",
        "pcb_component_id": null,
        "pcb_group_id": undefined,
        "pcb_smtpad_id": "pcb_smtpad_0",
        "pcb_solder_paste_id": "pcb_solder_paste_0",
        "shape": "rect",
        "subcircuit_id": "subcircuit_source_group_0",
        "type": "pcb_solder_paste",
        "width": 1.4,
        "x": -2,
        "y": 0,
      },
      {
        "ccw_rotation": 30,
        "corner_radius": 0.27999999999999997,
        "height": 1.0499999999999998,
        "layer": "top",
        "pcb_component_id": null,
        "pcb_group_id": undefined,
        "pcb_smtpad_id": "pcb_smtpad_1",
        "pcb_solder_paste_id": "pcb_solder_paste_1",
        "shape": "rotated_rect",
        "subcircuit_id": "subcircuit_source_group_0",
        "type": "pcb_solder_paste",
        "width": 1.4,
        "x": 2,
        "y": 0,
      },
    ]
  `)
})
