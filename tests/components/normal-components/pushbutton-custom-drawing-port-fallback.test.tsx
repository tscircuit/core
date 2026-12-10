import { expect, test } from "bun:test"
import type { Port } from "lib/components/primitive-components/Port"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pushbutton drawings without ports retain the selected symbol's terminals", async () => {
  const { circuit } = getTestFixture()
  circuit.pcbDisabled = true

  circuit.add(
    <board>
      <pushbutton
        name="SW1"
        symbolName="push_button_normally_closed_momentary"
        symbol={
          <symbol>
            <schematicrect width={0.6} height={0.3} strokeWidth={0.03} />
          </symbol>
        }
        connections={{ pin1: "net.INPUT", pin2: "net.OUTPUT" }}
      />
      <schematictext
        text="SW1: drawing only; terminals from the normally-closed symbol"
        schY={1}
        fontSize={0.18}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(circuit.db.source_port.list().map((port) => port.pin_number)).toEqual([
    1, 2,
  ])
  expect(circuit.db.schematic_port.list().map((port) => port.center)).toEqual([
    { x: -0.47, y: -0.05 },
    { x: 0.47, y: -0.05 },
  ])
  const pin1 = circuit.selectOne(".SW1 > .pin1") as Port
  const pin2 = circuit.selectOne(".SW1 > .pin2") as Port
  expect(pin1.schematicSymbolPortDef).toMatchObject({
    x: -0.47,
    y: -0.05,
    labels: ["1"],
  })
  expect(pin2.schematicSymbolPortDef).toMatchObject({
    x: 0.47,
    y: -0.05,
    labels: ["2"],
  })
  expect(circuit.db.source_trace_not_connected_error.list()).toHaveLength(0)
  expect(circuit.db.schematic_trace.list()).toHaveLength(2)

  await expect(circuit).toMatchSchematicSnapshot(import.meta.path, {
    grid: false,
  })
})
