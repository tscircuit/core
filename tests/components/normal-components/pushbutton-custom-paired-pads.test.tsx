import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("paired pushbutton pads connect through custom symbol terminals", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board routingDisabled>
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
            <port name="pin1" pinNumber={1} schX={-1} schY={0} />
            <port name="pin2" pinNumber={2} schX={1} schY={0} />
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
  expect(ports.every((port) => port.is_connected)).toBe(true)
  expect(ports.find((p) => p.pin_number === 3)).toMatchObject({
    center: { y: -1 },
    facing_direction: "down",
  })
  expect(ports.find((p) => p.pin_number === 4)).toMatchObject({
    center: { y: 1 },
    facing_direction: "up",
  })
})
