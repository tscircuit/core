import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("custom symbol omits schematic_port for unplaced footprint NC pins while keeping source_port, pcb_port, and explicit symbol NC markers", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="10mm" height="10mm" routingDisabled>
      <chip
        name="BZ1"
        footprint="sot23"
        schX={-1.5}
        schY={0}
        pinLabels={{ pin1: "POS", pin2: "NEG", pin3: "NC" }}
        pinAttributes={{ pin3: { doNotConnect: true } }}
        symbol={
          <symbol>
            <schematicrect width={0.4} height={0.4} strokeWidth={0.03} />
            <port
              name="POS"
              pinNumber={1}
              direction="left"
              schX={-0.4}
              schY={0.1}
            />
            <port
              name="NEG"
              pinNumber={2}
              direction="left"
              schX={-0.4}
              schY={-0.1}
            />
          </symbol>
        }
      />
      <chip
        name="BZ2"
        footprint="sot23"
        schX={1.5}
        schY={0}
        pinLabels={{ pin1: "POS", pin2: "NEG", pin3: "NC" }}
        pinAttributes={{ pin3: { doNotConnect: true } }}
        symbol={
          <symbol>
            <schematicrect width={0.4} height={0.4} strokeWidth={0.03} />
            <port
              name="POS"
              pinNumber={1}
              direction="left"
              schX={-0.4}
              schY={0.1}
            />
            <port
              name="NEG"
              pinNumber={2}
              direction="left"
              schX={-0.4}
              schY={-0.1}
            />
            <port
              name="NC"
              pinNumber={3}
              direction="right"
              schX={0.4}
              schY={0}
            />
          </symbol>
        }
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const bz1Source = circuit.db.source_component.getWhere({ name: "BZ1" })!
  const bz1Schematic = circuit.db.schematic_component.getWhere({
    source_component_id: bz1Source.source_component_id,
  })!
  const bz1Pcb = circuit.db.pcb_component.getWhere({
    source_component_id: bz1Source.source_component_id,
  })!

  const bz1SourcePorts = circuit.db.source_port
    .list()
    .filter(
      (port) => port.source_component_id === bz1Source.source_component_id,
    )
  expect(bz1SourcePorts).toHaveLength(3)

  const bz1NcSourcePort = bz1SourcePorts.find((port) => port.pin_number === 3)!
  expect(bz1NcSourcePort.do_not_connect).toBe(true)

  const bz1PcbPorts = circuit.db.pcb_port
    .list()
    .filter((port) => port.pcb_component_id === bz1Pcb.pcb_component_id)
  expect(bz1PcbPorts).toHaveLength(3)
  expect(
    bz1PcbPorts.some(
      (port) => port.source_port_id === bz1NcSourcePort.source_port_id,
    ),
  ).toBe(true)

  const bz1SchematicPorts = circuit.db.schematic_port
    .list()
    .filter(
      (port) =>
        port.schematic_component_id === bz1Schematic.schematic_component_id,
    )
  expect(bz1SchematicPorts).toHaveLength(2)
  expect(
    bz1SchematicPorts.map((port) => port.pin_number).sort((a, b) => a! - b!),
  ).toEqual([1, 2])
  expect(
    bz1SchematicPorts.some(
      (port) => port.source_port_id === bz1NcSourcePort.source_port_id,
    ),
  ).toBe(false)

  const bz2Source = circuit.db.source_component.getWhere({ name: "BZ2" })!
  const bz2Schematic = circuit.db.schematic_component.getWhere({
    source_component_id: bz2Source.source_component_id,
  })!
  const bz2SchematicPorts = circuit.db.schematic_port
    .list()
    .filter(
      (port) =>
        port.schematic_component_id === bz2Schematic.schematic_component_id,
    )
  expect(bz2SchematicPorts).toHaveLength(3)
  const bz2NcSchematicPort = bz2SchematicPorts.find(
    (port) => port.pin_number === 3,
  )!
  expect(bz2NcSchematicPort.center.x).toBeCloseTo(1.9, 5)
  expect(bz2NcSchematicPort.center.y).toBeCloseTo(0, 5)

  await expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
