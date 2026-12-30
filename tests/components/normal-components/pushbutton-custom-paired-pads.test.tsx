import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("paired pushbutton pads connect through custom symbol terminals", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board routingDisabled>
      <schematictext
        text="SW1: VCC on pads 1+3, GND on 2+4"
        schY={2}
        fontSize={0.2}
      />
      <pushbutton
        name="SW1"
        footprint="pushbutton"
        schRotation={90}
        internallyConnectedPins={[
          [1, 3],
          [2, 4],
        ]}
        symbol={
          <symbol>
            <schematicrect width={1.6} height={0.5} strokeWidth={0.03} />
            <port
              name="pin1"
              pinNumber={1}
              direction="left"
              schX={-0.8}
              schY={0}
            />
            <port
              name="pin2"
              pinNumber={2}
              direction="right"
              schX={0.8}
              schY={0}
            />
          </symbol>
        }
      />
      <trace from="SW1.pin3" to="net.VCC" />
      <trace from="SW1.pin4" to="net.GND" />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_port.list()).toHaveLength(4)
  const ports = circuit.db.schematic_port.list()
  expect(ports).toHaveLength(4)
  expect(ports.find((p) => p.pin_number === 3)?.center).toEqual(
    ports.find((p) => p.pin_number === 1)?.center,
  )
  expect(ports.find((p) => p.pin_number === 4)?.center).toEqual(
    ports.find((p) => p.pin_number === 2)?.center,
  )
  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
