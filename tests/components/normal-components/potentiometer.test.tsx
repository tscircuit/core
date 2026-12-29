import { test, expect } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("should render a two-pin potentiometer", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="10mm" height="10mm">
      <potentiometer name="P1" maxResistance="10k" pinVariant="two_pin" />
    </board>,
  )
  circuit.render()
  expect(circuit).toMatchSchematicSnapshot(
    import.meta.path + "-potentiometer-two-pin",
  )
})

test("should render a three-pin potentiometer", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="10mm" height="10mm">
      <potentiometer name="P2" maxResistance="20k" pinVariant="three_pin" />
    </board>,
  )
  circuit.render()
  expect(circuit).toMatchSchematicSnapshot(
    import.meta.path + "-potentiometer-three-pin",
  )
})

test("should render a potentiometer without pinVariant specified", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="10mm" height="10mm">
      <potentiometer name="P3" maxResistance="5k" />
    </board>,
  )
  circuit.render()
  expect(circuit).toMatchSchematicSnapshot(
    import.meta.path + "-potentiometer-default",
  )
})

test("should render multiple potentiometers with different rotations", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="10mm" height="10mm">
      <potentiometer
        name="P1"
        maxResistance="10k"
        schX={0}
        schY={0}
        schRotation={0}
      />
      <potentiometer
        name="P2"
        maxResistance="10k"
        schX={2}
        schY={0}
        schRotation={90}
      />
      <potentiometer
        name="P3"
        maxResistance="10k"
        schX={4}
        schY={0}
        schRotation={180}
      />
      <potentiometer
        name="P4"
        maxResistance="10k"
        schX={6}
        schY={0}
        schRotation={270}
      />
    </board>,
  )

  circuit.render()

  expect(circuit.db.schematic_component.list()).toHaveLength(4)
  expect(circuit.db.schematic_port.list()).toHaveLength(8)

  expect(circuit.getCircuitJson()).toMatchSchematicSnapshot(import.meta.path)
})

test("three-pad footprint without pinVariant gets the three-pin symbol", async () => {
  // https://github.com/tscircuit/core/issues/6413
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <potentiometer name="RV1" maxResistance="10k" footprint="potentiometer" />
      <trace from=".RV1 > .pin1" to="net.VCC" />
      <trace from=".RV1 > .pin2" to="net.WIPER" />
      <trace from=".RV1 > .pin3" to="net.GND" />
    </board>,
  )
  circuit.render()

  const sourceComponent = circuit.db.source_component.list()[0] as any
  expect(sourceComponent.pin_variant).toBe("three_pin")
  expect(sourceComponent.are_pins_interchangeable).toBe(false)
  expect(circuit.db.schematic_port.list()).toHaveLength(3)
  // all three traces reach the schematic, including the wiper
  expect(circuit.db.schematic_trace.list().length).toBe(3)

  expect(circuit).toMatchSchematicSnapshot(
    import.meta.path + "-potentiometer-three-pad-footprint",
  )
})

test("explicit pinVariant overrides the footprint pad count", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <potentiometer
        name="RV1"
        maxResistance="10k"
        pinVariant="two_pin"
        footprint="potentiometer"
      />
    </board>,
  )
  circuit.render()

  const sourceComponent = circuit.db.source_component.list()[0] as any
  expect(sourceComponent.pin_variant).toBe("two_pin")
  expect(circuit.db.schematic_port.list()).toHaveLength(2)
})

test("two-pad footprint without pinVariant stays two-pin", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <potentiometer name="RV1" maxResistance="10k" footprint="0402" />
    </board>,
  )
  circuit.render()

  const sourceComponent = circuit.db.source_component.list()[0] as any
  expect(sourceComponent.pin_variant).toBe("two_pin")
  expect(circuit.db.schematic_port.list()).toHaveLength(2)
})
