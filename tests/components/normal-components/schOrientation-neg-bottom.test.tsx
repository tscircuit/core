import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("schOrientation neg_bottom places the negative pin at the bottom", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="24mm" height="10mm">
      <led
        name="LED_pos_top"
        footprint="0402"
        schOrientation="pos_top"
        schX={-4}
      />
      <led
        name="LED_neg_bottom"
        footprint="0402"
        schOrientation="neg_bottom"
        schX={-2}
      />
      <diode
        name="D_pos_top"
        footprint="0402"
        schOrientation="pos_top"
        schX={0}
      />
      <diode
        name="D_neg_bottom"
        footprint="0402"
        schOrientation="neg_bottom"
        schX={2}
      />
      <battery name="BT_pos_top" schOrientation="pos_top" schX={4} />
      <battery name="BT_neg_bottom" schOrientation="neg_bottom" schX={6} />
    </board>,
  )

  circuit.render()

  expect(
    circuit.db.schematic_component.list().map((c) => c.symbol_name),
  ).toEqual([
    "led_down",
    "led_down",
    "diode_down",
    "diode_down",
    "battery_down",
    "battery_down",
  ])

  for (const schematicComponent of circuit.db.schematic_component.list()) {
    const pins = circuit.db.schematic_port
      .list()
      .filter(
        (port) =>
          port.schematic_component_id ===
          schematicComponent.schematic_component_id,
      )
    const pin1 = pins.find(
      (port) =>
        circuit.db.source_port.get(port.source_port_id!)?.pin_number === 1,
    )!
    const pin2 = pins.find(
      (port) =>
        circuit.db.source_port.get(port.source_port_id!)?.pin_number === 2,
    )!
    expect(pin1.center.y).toBeGreaterThan(pin2.center.y)
  }

  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
