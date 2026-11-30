import { expect, test } from "bun:test"
import type { Port } from "lib/components/primitive-components/Port"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pushbuttons preserve custom symbol pins, geometry, and trace connections", async () => {
  const { circuit } = getTestFixture()
  circuit.pcbDisabled = true

  circuit.add(
    <board>
      <pushbutton
        name="SW1"
        symbol={
          <symbol>
            <schematicrect width={1.2} height={0.5} strokeWidth={0.03} />
            <port
              name="pin3"
              pinNumber={3}
              direction="left"
              schX={-1}
              schY={0}
            />
            <port
              name="pin7"
              pinNumber={7}
              direction="right"
              schX={1}
              schY={0}
            />
          </symbol>
        }
      />
      <schematictext
        text="SW1: custom pins 3 and 7 only"
        schY={1}
        fontSize={0.18}
      />
      <schematictext text="pin3" schX={-1} schY={0.25} fontSize={0.15} />
      <schematictext text="pin7" schX={1} schY={0.25} fontSize={0.15} />
      <pushbutton
        name="SW2"
        schX={4}
        symbol={
          <symbol>
            <schematicrect width={1.2} height={0.5} strokeWidth={0.03} />
            <port
              name="pin1"
              pinNumber={1}
              direction="up"
              schX={0}
              schY={1.5}
              schStemLength={0.8}
            />
            <port
              name="pin2"
              pinNumber={2}
              direction="down"
              schX={0}
              schY={-1.5}
              schStemLength={0.6}
            />
          </symbol>
        }
      />
      <schematictext
        text="SW2: custom vertical pins 1 and 2"
        schX={4}
        schY={2.5}
        fontSize={0.18}
      />
      <schematictext text="pin1" schX={4.3} schY={1.5} fontSize={0.15} />
      <schematictext text="pin2" schX={4.3} schY={-1.5} fontSize={0.15} />
      <trace from=".SW1 > .pin3" to=".SW2 > .pin1" />
      <trace from=".SW1 > .pin7" to=".SW2 > .pin2" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const sw1 = circuit.db.source_component.getWhere({ name: "SW1" })!
  const sw2 = circuit.db.source_component.getWhere({ name: "SW2" })!
  const sw1SourcePorts = circuit.db.source_port.list({
    source_component_id: sw1.source_component_id,
  })
  const sw2SourcePorts = circuit.db.source_port.list({
    source_component_id: sw2.source_component_id,
  })

  expect(
    sw1SourcePorts.map(({ name, pin_number }) => ({ name, pin_number })),
  ).toEqual([
    { name: "pin3", pin_number: 3 },
    { name: "pin7", pin_number: 7 },
  ])
  expect(sw2SourcePorts.map((port) => port.pin_number)).toEqual([1, 2])
  expect(circuit.db.schematic_port.list()).toHaveLength(4)

  const pin3 = sw1SourcePorts.find((port) => port.pin_number === 3)!
  const pin7 = sw1SourcePorts.find((port) => port.pin_number === 7)!
  const pin1 = sw2SourcePorts.find((port) => port.pin_number === 1)!
  const pin2 = sw2SourcePorts.find((port) => port.pin_number === 2)!

  expect(
    circuit.db.schematic_port.getWhere({ source_port_id: pin3.source_port_id }),
  ).toMatchObject({
    pin_number: 3,
    center: { x: -1, y: 0 },
    facing_direction: "left",
  })
  expect(
    circuit.db.schematic_port.getWhere({ source_port_id: pin7.source_port_id }),
  ).toMatchObject({
    pin_number: 7,
    center: { x: 1, y: 0 },
    facing_direction: "right",
  })
  expect(
    circuit.db.schematic_port.getWhere({ source_port_id: pin1.source_port_id }),
  ).toMatchObject({
    pin_number: 1,
    center: { x: 4, y: 1.5 },
    facing_direction: "up",
    distance_from_component_edge: 0.8,
  })
  expect(
    circuit.db.schematic_port.getWhere({ source_port_id: pin2.source_port_id }),
  ).toMatchObject({
    pin_number: 2,
    center: { x: 4, y: -1.5 },
    facing_direction: "down",
    distance_from_component_edge: 0.6,
  })

  for (const selector of [".SW2 > .pin1", ".SW2 > .pin2"]) {
    const customSymbolPort = circuit.selectOne(selector) as Port
    expect(customSymbolPort.schematicSymbolPortDef).toBeNull()
  }

  const sourceTraces = circuit.db.source_trace.list()
  expect(sourceTraces).toHaveLength(2)
  for (const [fromPort, toPort] of [
    [pin3, pin1],
    [pin7, pin2],
  ]) {
    const sourceTrace = sourceTraces.find((trace) =>
      trace.connected_source_port_ids.includes(fromPort.source_port_id),
    )!
    expect(sourceTrace.connected_source_port_ids.toSorted()).toEqual(
      [fromPort.source_port_id, toPort.source_port_id].toSorted(),
    )
  }
  expect(circuit.db.source_trace_not_connected_error.list()).toHaveLength(0)
  expect(circuit.db.source_pin_missing_trace_warning.list()).toHaveLength(0)
  expect(circuit.db.schematic_trace.list()).toHaveLength(2)

  await expect(circuit).toMatchSchematicSnapshot(import.meta.path, {
    grid: false,
  })
})
