import { expect, it } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

it("three-pad footprint without a type gets the spdt symbol", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <switch name="SW1" footprint="pinrow3" />
      <trace from=".SW1 > .pin1" to="net.A" />
      <trace from=".SW1 > .pin3" to="net.B" />
    </board>,
  )
  circuit.render()

  const sourceComponent = circuit.db.source_component.list()[0] as any
  expect(sourceComponent.are_pins_interchangeable).toBe(false)
  expect(circuit.db.schematic_port.list()).toHaveLength(3)
  // both traces reach the schematic, including the one on pin3
  expect(circuit.db.schematic_trace.list()).toHaveLength(2)

  expect(circuit).toMatchSchematicSnapshot(
    `${import.meta.path}-spdt-from-three-pads`,
  )
})

it("six-pad footprint without a type gets the dpdt symbol", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <switch name="SW1" footprint="pinrow6" />
    </board>,
  )
  circuit.render()

  const sourceComponent = circuit.db.source_component.list()[0] as any
  expect(sourceComponent.are_pins_interchangeable).toBe(false)
  expect(circuit.db.schematic_port.list()).toHaveLength(6)
})

it("an explicit type prop overrides the footprint pad count", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <switch name="SW1" type="spst" footprint="pinrow3" />
    </board>,
  )
  circuit.render()

  const sourceComponent = circuit.db.source_component.list()[0] as any
  expect(sourceComponent.are_pins_interchangeable).toBe(true)
  expect(circuit.db.schematic_port.list()).toHaveLength(2)
})

it("no footprint keeps the spst default", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <switch name="SW1" />
    </board>,
  )
  circuit.render()

  const sourceComponent = circuit.db.source_component.list()[0] as any
  expect(sourceComponent.are_pins_interchangeable).toBe(true)
})
