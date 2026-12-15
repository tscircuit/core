import { expect, test } from "bun:test"
import { Fragment } from "react"
import { createAutoroutingPhaseIoStack } from "tests/fixtures/create-autorouting-phase-io-stack"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const signalPinNumbers = [6, 7, 10, 11]

test("a later routing phase leaves the fanout escapes as the fanout phase routed them", async () => {
  const { circuit } = getTestFixture()
  const autoroutingPhaseIoStack = createAutoroutingPhaseIoStack(circuit)

  circuit.add(
    <board
      width="24mm"
      height="12mm"
      layers={4}
      minTraceWidth="0.1mm"
      defaultTraceWidth="0.1mm"
      minTraceToPadEdgeClearance="0.1mm"
      minViaEdgeToPadEdgeClearance="0.1mm"
      minViaHoleDiameter="0.2mm"
      minViaPadDiameter="0.5mm"
    >
      <autoroutingphase autorouter={{ local: true, groupMode: "subcircuit" }} />
      <copperpour layer="inner1" connectsTo="net.GND" />
      <breakout
        name="U1_BREAKOUT"
        pcbX={-4}
        width="6mm"
        height="6mm"
        fanoutRoutingLayers={["top", "bottom"]}
        fanoutPourNetMap={{ inner1: "GND" }}
        busFanoutDirections={{ DATA_BUS: "center_right" }}
      >
        <chip name="U1" footprint="bga16_grid4x4_p0.8mm" />
        <trace name="GND_DROP" from=".U1 > .pin1" to="net.GND" />
      </breakout>
      <chip name="U2" footprint="bga16_grid4x4_p0.8mm" pcbX={5} />
      {signalPinNumbers.map((pinNumber, busIndex) => (
        <Fragment key={pinNumber}>
          <trace
            name={`DATA${busIndex}`}
            from={`.U1 > .pin${pinNumber}`}
            to={`.U2 > .pin${pinNumber}`}
          />
        </Fragment>
      ))}
      <bus
        name="DATA_BUS"
        connections={signalPinNumbers.map((_, busIndex) => `DATA${busIndex}`)}
      />
      <pcbnotetext
        text="U1 fans out first, then global routing: the escapes stay as routed"
        pcbY={5}
        fontSize="0.3mm"
        anchorAlignment="center"
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(autoroutingPhaseIoStack).toHaveLength(2)
  const escapes = autoroutingPhaseIoStack[0]!.endSimpleRouteJson!.traces!
  expect(escapes.length).toBeGreaterThan(0)
  const reshapedEscapes =
    autoroutingPhaseIoStack[1]!.endSimpleRouteJson!.traces!.filter((trace) =>
      escapes.some(
        (escape) =>
          [trace.pcb_trace_id, trace.__replaces_pcb_trace_id].includes(
            escape.pcb_trace_id,
          ) && JSON.stringify(trace.route) !== JSON.stringify(escape.route),
      ),
    )
  expect(reshapedEscapes.map((trace) => trace.pcb_trace_id)).toEqual([])
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
