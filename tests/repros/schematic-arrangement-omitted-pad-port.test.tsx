import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a trace cannot select an internal pad port for a pin omitted from the schematic", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board routingDisabled>
      <chip
        name="U1"
        schPinArrangement={{ leftSide: [1] }}
        footprint={
          <footprint>
            <smtpad
              portHints={["pin1"]}
              pcbX={0}
              width={1}
              height={1}
              shape="rect"
            />
            <platedhole
              portHints={["pin2"]}
              pcbX={-2}
              shape="circle"
              holeDiameter={0.8}
              outerDiameter={1.4}
            />
            <platedhole
              portHints={["pin2"]}
              pcbX={2}
              shape="circle"
              holeDiameter={0.8}
              outerDiameter={1.4}
            />
          </footprint>
        }
      />
      <resistor name="R1" resistance="1k" footprint="0402" pcbX={5} />
      <trace from="U1.pin2" to="R1.pin1" />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.source_trace.list()).toHaveLength(0)
  expect(circuit.db.source_component_internal_connection.list()).toEqual([])
  expect(circuit.db.source_trace_not_connected_error.list()).toEqual([
    expect.objectContaining({
      message: expect.stringContaining('does not have pin "pin2"'),
    }),
  ])
})
