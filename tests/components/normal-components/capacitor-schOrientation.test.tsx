import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const orientations = [
  "vertical",
  "horizontal",
  "pos_top",
  "pos_bottom",
  "pos_left",
  "pos_right",
  "neg_top",
  "neg_bottom",
  "neg_left",
  "neg_right",
] as const

test("polarized capacitor schOrientation", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="30mm" height="10mm" schMaxTraceDistance={1}>
      {orientations.map((o, i) => (
        <capacitor
          key={o}
          name={`C_${o}`}
          capacitance="1uF"
          polarized
          schOrientation={o}
          schX={(i % 5) * 3}
          schY={i < 5 ? 0 : 5}
          connections={{ pos: "net.POS", neg: "net.NEG" }}
        />
      ))}
    </board>,
  )

  circuit.render()

  const symbolNames = circuit.db.schematic_component
    .list()
    .map((c) => c.symbol_name)

  expect(symbolNames).toEqual([
    "capacitor_polarized_down",
    "capacitor_polarized_right",
    "capacitor_polarized_down",
    "capacitor_polarized_up",
    "capacitor_polarized_right",
    "capacitor_polarized_left",
    "capacitor_polarized_up",
    "capacitor_polarized_down",
    "capacitor_polarized_left",
    "capacitor_polarized_right",
  ])

  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})

test("schOrientation neg_bottom places the negative pin below the positive pin across polarized components", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="20mm">
      <led name="LED1" footprint="0402" schOrientation="neg_bottom" schX={0} />
      <diode name="D1" footprint="0402" schOrientation="neg_bottom" schX={3} />
      <battery
        name="BAT1"
        capacity="1000mAh"
        schOrientation="neg_bottom"
        schX={6}
      />
      <capacitor
        name="C1"
        capacitance="1uF"
        polarized
        schOrientation="neg_bottom"
        schX={9}
      />
    </board>,
  )

  circuit.render()

  const expectedSymbols: Record<string, string> = {
    LED1: "led_down",
    D1: "diode_down",
    BAT1: "battery_down",
    C1: "capacitor_polarized_down",
  }

  for (const [name, expectedSymbol] of Object.entries(expectedSymbols)) {
    const sourceComponent = circuit.db.source_component.getWhere({ name })!
    const schematicComponent = circuit.db.schematic_component.getWhere({
      source_component_id: sourceComponent.source_component_id,
    })!
    expect(schematicComponent.symbol_name).toBe(expectedSymbol)

    const sourcePorts = circuit.db.source_port
      .list()
      .filter(
        (port) =>
          port.source_component_id === sourceComponent.source_component_id,
      )
    const posSourcePort = sourcePorts.find(
      (port) =>
        port.port_hints?.includes("pos") || port.port_hints?.includes("anode"),
    )!
    const negSourcePort = sourcePorts.find(
      (port) =>
        port.port_hints?.includes("neg") ||
        port.port_hints?.includes("cathode"),
    )!

    const posSchPort = circuit.db.schematic_port.getWhere({
      source_port_id: posSourcePort.source_port_id,
    })!
    const negSchPort = circuit.db.schematic_port.getWhere({
      source_port_id: negSourcePort.source_port_id,
    })!

    expect(negSchPort.center.y).toBeLessThan(posSchPort.center.y)
  }
})
