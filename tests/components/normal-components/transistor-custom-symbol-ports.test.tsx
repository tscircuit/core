import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("custom symbol pin labels suppress default aliased transistor terminals", async () => {
  const { circuit } = getTestFixture()
  circuit.pcbDisabled = true

  circuit.add(
    <board>
      <transistor
        name="Q1"
        type="npn"
        pinLabels={{ pin3: "collector", pin7: "base" }}
        symbol={
          <symbol>
            <schematicrect width={1.2} height={0.5} strokeWidth={0.03} />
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
          </symbol>
        }
        connections={{ collector: "net.COLLECTOR", base: "net.BASE" }}
      />
      <schematictext
        text="Q1: custom collector pin3 and base pin7; no default terminals"
        schY={1}
        fontSize={0.18}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const sourcePorts = circuit.db.source_port.list()
  expect(sourcePorts.map((port) => port.pin_number)).toEqual([3, 7])
  expect(
    circuit.db.schematic_port.list().map((port) => port.pin_number),
  ).toEqual([3, 7])
  expect(circuit.db.source_trace_not_connected_error.list()).toHaveLength(0)
  expect(circuit.db.schematic_trace.list()).toHaveLength(2)

  await expect(circuit).toMatchSchematicSnapshot(import.meta.path, {
    grid: false,
  })
})
