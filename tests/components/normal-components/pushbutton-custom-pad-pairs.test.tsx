import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("secondary pads follow the same resized and rotated pushbutton terminals", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={12} height={10} routingDisabled>
      <pushbutton
        name="SW1"
        schRotation={90}
        footprint="pushbutton"
        internallyConnectedPins={[
          [1, 3],
          [2, 4],
        ]}
        connections={{ pin3: "net.START", pin4: "net.GND" }}
        symbol={
          <symbol width={4}>
            <schematicrect width={1.2} height={0.6} strokeWidth={0.03} />
            <port
              name="pin1"
              pinNumber={1}
              direction="left"
              schX={-1}
              schY={0}
              schStemLength={0.4}
            />
            <port
              name="pin2"
              pinNumber={2}
              direction="right"
              schX={1}
              schY={0}
              schStemLength={0.4}
            />
            <schematictext text="1 + 3" schX={-0.3} schY={0} fontSize={0.12} />
            <schematictext text="2 + 4" schX={0.3} schY={0} fontSize={0.12} />
          </symbol>
        }
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_port.list()).toHaveLength(4)
  const terminals = circuit.db.schematic_port.list()
  expect(terminals).toHaveLength(4)
  for (const [primary, secondary] of [
    [1, 3],
    [2, 4],
  ]) {
    const terminal = terminals.find((p) => p.pin_number === primary)!
    const pad = terminals.find((p) => p.pin_number === secondary)!
    expect(pad.source_port_id).not.toBe(terminal.source_port_id)
    expect(pad.center).toEqual(terminal.center)
    expect(pad.facing_direction).toBe(terminal.facing_direction)
    expect(pad.side_of_component).toBe(terminal.side_of_component)
    expect(pad.distance_from_component_edge).toBeCloseTo(
      terminal.distance_from_component_edge!,
    )
  }
  await expect(circuit).toMatchSchematicSnapshot(import.meta.path, {
    grid: false,
    width: 550,
    height: 800,
  })
})
