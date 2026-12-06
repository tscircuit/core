import { expect, test } from "bun:test"
import type { AnyCircuitElement } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const symbol: AnyCircuitElement[] = [
  {
    type: "schematic_symbol",
    schematic_symbol_id: "custom_pushbutton",
  },
  {
    type: "schematic_component",
    schematic_component_id: "imported_pushbutton",
    source_component_id: "imported_pushbutton_source",
    schematic_symbol_id: "custom_pushbutton",
    center: { x: 40, y: 12.5 },
    size: { width: 2, height: 1.6 },
    is_box_with_pins: true,
  },
  {
    type: "source_port",
    source_port_id: "terminal_1",
    source_component_id: "imported_pushbutton_source",
    name: "pin1",
    pin_number: 1,
  },
  {
    type: "source_port",
    source_port_id: "terminal_2",
    source_component_id: "imported_pushbutton_source",
    name: "pin2",
    pin_number: 2,
  },
  {
    type: "schematic_port",
    schematic_port_id: "terminal_drawing_1",
    schematic_component_id: "imported_pushbutton",
    source_port_id: "terminal_1",
    pin_number: 1,
    center: { x: 38, y: 13 },
    facing_direction: "left",
    side_of_component: "left",
    distance_from_component_edge: 0.4,
  },
  {
    type: "schematic_port",
    schematic_port_id: "terminal_drawing_2",
    schematic_component_id: "imported_pushbutton",
    source_port_id: "terminal_2",
    pin_number: 2,
    center: { x: 42, y: 12 },
    facing_direction: "right",
    side_of_component: "right",
    distance_from_component_edge: 0.4,
  },
  {
    type: "schematic_rect",
    schematic_rect_id: "pushbutton_body",
    schematic_component_id: "imported_pushbutton",
    center: { x: 40, y: 12.5 },
    width: 2,
    height: 1.6,
    rotation: 0,
    stroke_width: 0.03,
    color: "rgba(132, 0, 0)",
    is_filled: false,
    is_dashed: false,
  },
]

test("secondary pushbutton pads inherit custom terminals for unpositioned net labels", async () => {
  const { circuit } = getTestFixture()
  circuit.pcbDisabled = true
  circuit.add(
    <board>
      <pushbutton
        name="SW1"
        schX={3}
        schY={-1}
        symbol={symbol}
        footprint="pushbutton"
        internallyConnectedPins={[
          [1, 3],
          [2, 4],
        ]}
      />
      <netlabel net="PAD3_INPUT" connectsTo=".SW1 > .pin3" />
      <netlabel net="PAD4_OUTPUT" connectsTo=".SW1 > .pin4" />
      <schematictext
        text="SW1: pads 3 and 4 inherit custom terminals 1 and 2"
        schX={3}
        schY={1}
        fontSize={0.18}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  const sourcePorts = circuit.db.source_port.list()
  expect(sourcePorts.map((port) => port.pin_number).sort()).toEqual([
    1, 2, 3, 4,
  ])
  const schematicPorts = circuit.db.schematic_port.list()
  expect(schematicPorts).toHaveLength(4)
  const pin1 = schematicPorts.find((port) => port.pin_number === 1)!
  const pin2 = schematicPorts.find((port) => port.pin_number === 2)!
  const pin3 = schematicPorts.find((port) => port.pin_number === 3)!
  const pin4 = schematicPorts.find((port) => port.pin_number === 4)!
  expect(pin1.center).toEqual({ x: 1, y: -0.5 })
  expect(pin2.center).toEqual({ x: 5, y: -1.5 })
  expect(pin3.center).toEqual(pin1.center)
  expect(pin4.center).toEqual(pin2.center)
  expect(
    circuit.db.schematic_net_label.getWhere({ text: "PAD3_INPUT" }),
  ).toMatchObject({ anchor_position: pin1.center })
  expect(
    circuit.db.schematic_net_label.getWhere({ text: "PAD4_OUTPUT" }),
  ).toMatchObject({ anchor_position: pin2.center })
  expect(circuit.db.source_trace_not_connected_error.list()).toHaveLength(0)

  await expect(circuit).toMatchSchematicSnapshot(import.meta.path, {
    grid: false,
  })
})
