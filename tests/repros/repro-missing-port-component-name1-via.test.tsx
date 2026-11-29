import { beforeAll, expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { getTracePortErrorSnapshot } from "tests/fixtures/get-trace-port-error-snapshot"

let messages: string[]

beforeAll(async () => {
  const { circuit } = getTestFixture()
  circuit.schematicDisabled = true
  circuit.add(
    <board width={90} height={32} layers={2} routingDisabled>
      <via name="V1" pcbX={-22} pcbY={7} fromLayer="top" toLayer="bottom" />
      <group name="G1" pcbX={22} pcbY={7}>
        <via name="V2" fromLayer="top" toLayer="bottom" />
      </group>
      <trace from=".V1 > .inner1" to="net.SIGNAL1" />
      <trace from=".G1>.V2>.inner2" to="net.SIGNAL2" />
      <pcbnotetext
        pcbY={12}
        fontSize={1.2}
        color="#f4f4f4"
        text="Two-layer vias: inner1 / inner2 intentionally do not exist"
      />
      <pcbnotetext
        pcbX={-22}
        pcbY={9}
        fontSize={1.2}
        color="#f4f4f4"
        text="V1: top, bottom"
      />
      <pcbnotetext
        pcbX={22}
        pcbY={9}
        fontSize={1.2}
        color="#f4f4f4"
        text="G1 > V2: top, bottom"
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const errors = circuit.db.source_trace_not_connected_error.list()
  expect(errors).toHaveLength(2)
  messages = errors.map((error) => error.message)
  // A snapshot failure must not satisfy test.failing.
  await expect(
    getTracePortErrorSnapshot(circuit.getCircuitJson()),
  ).toMatchPcbSnapshot(import.meta.path, {
    width: 1200,
    matchBoardAspectRatio: true,
    drawPaddingOutsideBoard: false,
  })
})

test.failing(
  "missing via ports report the via name, including inside a group",
  () => {
    expect(messages).toEqual([
      'Could not find port for selector ".V1 > .inner1". Component "V1" found, but does not have pin "inner1". It has [top, bottom]',
      'Could not find port for selector ".G1>.V2>.inner2". Component "V2" found, but does not have pin "inner2". It has [top, bottom]',
    ])
  },
)
