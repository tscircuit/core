import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("custom symbol does not draw a floating no-connect marker for an omitted pin", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="10mm" height="10mm" routingDisabled>
      <chip
        name="BZ1"
        footprint="sot23"
        pinLabels={{ pin1: "POS", pin2: "NEG", pin3: "NC" }}
        pinAttributes={{ pin3: { doNotConnect: true } }}
        symbol={
          <symbol>
            <schematicrect width={0.8} height={0.8} strokeWidth={0.03} />
            <schematictext
              schX={0}
              schY={-0.7}
              text="pin3 (NC) not in symbol"
              fontSize={0.12}
            />
            <port
              name="POS"
              pinNumber={1}
              direction="left"
              schX={-0.8}
              schY={0.2}
              schStemLength={0.4}
            />
            <port
              name="NEG"
              pinNumber={2}
              direction="left"
              schX={-0.8}
              schY={-0.2}
              schStemLength={0.4}
            />
          </symbol>
        }
      />
    </board>,
  )

  circuit.render()

  expect(circuit.db.source_port.list()).toHaveLength(3)
  expect(circuit.db.pcb_port.list()).toHaveLength(3)
  expect(circuit.db.schematic_port.list()).toHaveLength(2)
  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
