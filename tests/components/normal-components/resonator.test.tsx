import { it, expect } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

it("renders resonator symbol variants", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="10mm" height="10mm">
      <resonator
        name="K1"
        frequency="1MHz"
        loadCapacitance="20pF"
        pinVariant="no_ground"
      />
      <resonator
        name="K2"
        frequency="16MHz"
        loadCapacitance="22pF"
        pinVariant="ground_pin"
        schY={-4}
      />
      <resonator
        name="K3"
        frequency="32MHz"
        loadCapacitance="18pF"
        pinVariant="two_ground_pins"
        schX={6}
      />
      <resonator
        name="K4"
        frequency="8MHz"
        loadCapacitance="15pF"
        schX={6}
        schY={-4}
      />
    </board>,
  )
  circuit.render()
  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})

it("three-pad footprint without pinVariant gets the ground_pin symbol", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <resonator
        name="U1"
        frequency="8MHz"
        loadCapacitance="22pF"
        footprint={
          <footprint>
            <smtpad
              portHints={["pin1"]}
              pcbX="-1.2mm"
              shape="rect"
              width="0.8mm"
              height="1mm"
            />
            <smtpad
              portHints={["pin2"]}
              pcbX="0mm"
              shape="rect"
              width="0.8mm"
              height="1mm"
            />
            <smtpad
              portHints={["pin3"]}
              pcbX="1.2mm"
              shape="rect"
              width="0.8mm"
              height="1mm"
            />
          </footprint>
        }
      />
      <trace from=".U1 > .pin1" to="net.XIN" />
      <trace from=".U1 > .pin3" to="net.XOUT" />
      <trace from=".U1 > .pin2" to="net.GND" />
    </board>,
  )
  circuit.render()

  const sourceComponent = circuit.db.source_component.list()[0] as any
  expect(sourceComponent.pin_variant).toBe("ground_pin")
  expect(circuit.db.schematic_port.list()).toHaveLength(3)
  // all three traces reach the schematic, including the ground pin
  expect(circuit.db.schematic_trace.list().length).toBe(3)

  expect(circuit).toMatchSchematicSnapshot(
    import.meta.path + "-resonator-three-pad-footprint",
  )
})

it("explicit pinVariant overrides the footprint pad count", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <resonator
        name="U1"
        frequency="8MHz"
        loadCapacitance="22pF"
        pinVariant="no_ground"
        footprint={
          <footprint>
            <smtpad
              portHints={["pin1"]}
              pcbX="-1.2mm"
              shape="rect"
              width="0.8mm"
              height="1mm"
            />
            <smtpad
              portHints={["pin2"]}
              pcbX="0mm"
              shape="rect"
              width="0.8mm"
              height="1mm"
            />
            <smtpad
              portHints={["pin3"]}
              pcbX="1.2mm"
              shape="rect"
              width="0.8mm"
              height="1mm"
            />
          </footprint>
        }
      />
    </board>,
  )
  circuit.render()

  const sourceComponent = circuit.db.source_component.list()[0] as any
  expect(sourceComponent.pin_variant).toBe("no_ground")
})

it("no footprint without pinVariant stays no_ground", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <resonator name="U1" frequency="8MHz" loadCapacitance="22pF" />
    </board>,
  )
  circuit.render()

  const sourceComponent = circuit.db.source_component.list()[0] as any
  expect(sourceComponent.pin_variant).toBe("no_ground")
})
