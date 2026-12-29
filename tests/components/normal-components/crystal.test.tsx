import { expect, it } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

it("should render a two-pin crystal", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="10mm" height="10mm">
      <crystal
        name="X1"
        frequency="1MHz"
        loadCapacitance="20pF"
        pinVariant="two_pin"
      />
    </board>,
  )
  circuit.render()
  expect(circuit).toMatchSchematicSnapshot(
    import.meta.path + "-crystal-two-pin",
  )
})

it("should render a four-pin crystal", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="10mm" height="10mm">
      <crystal
        name="X1"
        frequency="16MHz"
        loadCapacitance="22pF"
        pinVariant="four_pin"
      />
      <crystal
        name="X2"
        frequency="16MHz"
        loadCapacitance="22pF"
        pinVariant="four_pin"
        schRotation={90}
        schY={3}
      />
      <crystal
        name="X3"
        frequency="16MHz"
        loadCapacitance="22pF"
        pinVariant="four_pin"
        schRotation={180}
        schY={-3}
      />
    </board>,
  )
  circuit.render()
  expect(circuit).toMatchSchematicSnapshot(
    import.meta.path + "-crystal-four-pin",
  )
})

it("should render a crystal without pinVariant specified (default to two-pin)", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="10mm" height="10mm">
      <crystal name="X3" frequency="8MHz" loadCapacitance="15pF" />
    </board>,
  )
  circuit.render()
  expect(circuit).toMatchSchematicSnapshot(
    import.meta.path + "-crystal-default",
  )
})

it("four-pad footprint without pinVariant gets the four-pin symbol", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <crystal
        name="Y1"
        frequency="16MHz"
        loadCapacitance="22pF"
        footprint="crystal"
      />
      <trace from=".Y1 > .pin1" to="net.XIN" />
      <trace from=".Y1 > .pin3" to="net.XOUT" />
    </board>,
  )
  circuit.render()

  const sourceComponent = circuit.db.source_component.list()[0] as any
  expect(sourceComponent.pin_variant).toBe("four_pin")
  expect(sourceComponent.are_pins_interchangeable).toBe(false)
  expect(circuit.db.schematic_port.list()).toHaveLength(4)
  // both signal traces reach the schematic, including pin3
  expect(circuit.db.schematic_trace.list().length).toBe(2)

  expect(circuit).toMatchSchematicSnapshot(
    import.meta.path + "-crystal-four-pad-footprint",
  )
})

it("explicit pinVariant overrides the footprint pad count", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <crystal
        name="Y1"
        frequency="16MHz"
        loadCapacitance="22pF"
        pinVariant="two_pin"
        footprint="crystal"
      />
    </board>,
  )
  circuit.render()

  const sourceComponent = circuit.db.source_component.list()[0] as any
  expect(sourceComponent.pin_variant).toBe("two_pin")
  expect(circuit.db.schematic_port.list()).toHaveLength(2)
})

it("no footprint without pinVariant stays two-pin", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <crystal name="Y1" frequency="1MHz" loadCapacitance="20pF" />
    </board>,
  )
  circuit.render()

  const sourceComponent = circuit.db.source_component.list()[0] as any
  expect(sourceComponent.pin_variant).toBe("two_pin")
  expect(circuit.db.schematic_port.list()).toHaveLength(2)
})
