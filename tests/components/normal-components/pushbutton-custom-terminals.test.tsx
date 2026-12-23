import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a pushbutton uses the two pins declared by its custom symbol", async () => {
  const { circuit } = getTestFixture()
  circuit.pcbDisabled = true
  circuit.add(
    <board>
      <pushbutton
        name="SW1"
        symbol={
          <symbol>
            <schematicrect width={1.2} height={0.6} strokeWidth={0.03} />
            <port
              name="pin3"
              pinNumber={3}
              direction="left"
              schX={-1}
              schY={0}
              schStemLength={0.4}
            />
            <port
              name="pin7"
              pinNumber={7}
              direction="right"
              schX={1}
              schY={0}
              schStemLength={0.4}
            />
            <schematictext text="3" schX={-0.4} schY={0} fontSize={0.2} />
            <schematictext text="7" schX={0.4} schY={0} fontSize={0.2} />
          </symbol>
        }
        connections={{ pin3: "net.RESET", pin7: "net.GND" }}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  const pins = circuit.db.source_port.list()
  expect(pins.map((pin) => pin.pin_number)).toEqual([3, 7])
  expect(
    circuit.db.schematic_port.list().map((port) => port.source_port_id),
  ).toEqual(pins.map((pin) => pin.source_port_id))
  expect(circuit.db.source_trace.list()).toHaveLength(2)
  await expect(circuit).toMatchSchematicSnapshot(import.meta.path, {
    grid: false,
  })
})
