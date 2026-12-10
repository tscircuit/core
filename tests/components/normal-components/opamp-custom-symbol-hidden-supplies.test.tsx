import { expect, test } from "bun:test"
import type { AnyCircuitElement } from "circuit-json"
import { OpAmp } from "lib/components/normal-components/OpAmp"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const symbol: AnyCircuitElement[] = [
  {
    type: "schematic_symbol",
    schematic_symbol_id: "custom_opamp",
  },
  {
    type: "schematic_component",
    schematic_component_id: "imported_opamp",
    source_component_id: "imported_opamp_source",
    schematic_symbol_id: "custom_opamp",
    center: { x: 0, y: 0 },
    size: { width: 2, height: 1.6 },
    is_box_with_pins: true,
  },
  {
    type: "source_port",
    source_port_id: "signal_1",
    source_component_id: "imported_opamp_source",
    name: "non_inverting_input",
    pin_number: 1,
  },
  {
    type: "source_port",
    source_port_id: "signal_2",
    source_component_id: "imported_opamp_source",
    name: "inverting_input",
    pin_number: 2,
  },
  {
    type: "source_port",
    source_port_id: "signal_3",
    source_component_id: "imported_opamp_source",
    name: "output",
    pin_number: 3,
  },
  {
    type: "schematic_port",
    schematic_port_id: "signal_drawing_1",
    schematic_component_id: "imported_opamp",
    source_port_id: "signal_1",
    pin_number: 1,
    center: { x: -2, y: 0.5 },
    facing_direction: "left",
    side_of_component: "left",
    distance_from_component_edge: 0.4,
  },
  {
    type: "schematic_port",
    schematic_port_id: "signal_drawing_2",
    schematic_component_id: "imported_opamp",
    source_port_id: "signal_2",
    pin_number: 2,
    center: { x: -2, y: -0.5 },
    facing_direction: "left",
    side_of_component: "left",
    distance_from_component_edge: 0.4,
  },
  {
    type: "schematic_port",
    schematic_port_id: "signal_drawing_3",
    schematic_component_id: "imported_opamp",
    source_port_id: "signal_3",
    pin_number: 3,
    center: { x: 2, y: 0 },
    facing_direction: "right",
    side_of_component: "right",
    distance_from_component_edge: 0.4,
  },
  {
    type: "schematic_rect",
    schematic_rect_id: "opamp_body",
    schematic_component_id: "imported_opamp",
    center: { x: 0, y: 0 },
    width: 2,
    height: 1.6,
    rotation: 0,
    stroke_width: 0.03,
    color: "rgba(132, 0, 0)",
    is_filled: false,
    is_dashed: false,
  },
]

test("imported opamp signal terminals retain the required hidden supply ports", async () => {
  expect(() => new OpAmp({ name: "U1", symbol })).not.toThrow()

  const { circuit } = getTestFixture()
  circuit.pcbDisabled = true
  circuit.add(
    <board>
      <opamp name="U1" symbol={symbol} />
      <schematictext
        text="U1: three custom signal terminals; hidden supplies on pins 4 and 5"
        schY={1.8}
        fontSize={0.18}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  const opamp = circuit.selectOne("opamp") as OpAmp
  const sourcePorts = circuit.db.source_port.list()
  expect(sourcePorts.map((port) => port.pin_number).sort()).toEqual([
    1, 2, 3, 4, 5,
  ])
  expect(opamp.positive_supply._parsedProps.pinNumber).toBe(4)
  expect(opamp.negative_supply._parsedProps.pinNumber).toBe(5)
  expect(
    circuit.db.schematic_port.list().map((port) => port.pin_number),
  ).toEqual([1, 2, 3])
  expect(circuit.db.simulation_op_amp.list()).toEqual([
    expect.objectContaining({
      positive_supply_source_port_id: sourcePorts.find(
        (port) => port.pin_number === 4,
      )!.source_port_id,
      negative_supply_source_port_id: sourcePorts.find(
        (port) => port.pin_number === 5,
      )!.source_port_id,
    }),
  ])
  await expect(circuit).toMatchSchematicSnapshot(import.meta.path, {
    grid: false,
  })
})
