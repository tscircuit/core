import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test.failing(
  "a pushbutton uses only the pins declared by its custom symbol",
  () => {
    const { circuit } = getTestFixture({ platform: { pcbDisabled: true } })
    circuit.add(
      <board>
        <schematictext
          text="SW1: pin3 to VCC, pin7 to GND"
          schY={1.5}
          fontSize={0.2}
        />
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
        <trace from="SW1.pin3" to="net.VCC" />
        <trace from="SW1.pin7" to="net.GND" />
      </board>,
    )
    circuit.render()
    expect(circuit).toMatchSchematicSnapshot(import.meta.path)
    expect(
      circuit.db.source_port.list().map((port) => port.pin_number),
    ).toEqual([3, 7])
  },
)
