import { beforeAll, expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { getTracePortErrorSnapshot } from "tests/fixtures/get-trace-port-error-snapshot"

let message: string

beforeAll(async () => {
  const { circuit } = getTestFixture()
  circuit.schematicDisabled = true
  circuit.add(
    <board width={90} height={30} routingDisabled>
      <chip
        name="U1"
        footprint="soic8"
        pinLabels={{ pin1: "VCC", pin2: "GND" }}
        pcbX={-32}
        pcbY={8}
      />
      <trace from=".U1 > .NOPE" to="net.SIGNAL" />
      <pcbnotetext
        pcbY={12}
        fontSize={1.2}
        color="#f4f4f4"
        text="U1 has eight pins, including VCC and GND; NOPE is absent"
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const errors = circuit.db.source_trace_not_connected_error.list()
  expect(errors).toHaveLength(1)
  message = errors[0].message
  await expect(
    getTracePortErrorSnapshot(circuit.getCircuitJson()),
  ).toMatchPcbSnapshot(import.meta.path, {
    width: 1200,
    matchBoardAspectRatio: true,
    drawPaddingOutsideBoard: false,
  })
})

test.failing(
  "a missing chip port reports the chip and its actual available pins",
  () => {
    expect(message).toBe(
      'Could not find port for selector ".U1 > .NOPE". Component "U1" found, but does not have pin "NOPE". It has [VCC, pin1, 1, GND, pin2, 2, pin3, 3, pin4, 4, pin5, 5, pin6, 6, pin7, 7, pin8, 8]',
    )
  },
)
