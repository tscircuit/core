import { expect, test } from "bun:test"
import type { SolverStartedEvent } from "lib/events"
import { createAutoroutingPhaseIoStack } from "tests/fixtures/create-autorouting-phase-io-stack"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// A 0.5 mm pitch ball grid with 0.23 mm balls. A 0.1 mm trace does not fit
// between two rows of balls, and a 0.28 mm via between four balls is 0.099 mm
// from each of them, so the centre balls leave through vias between the
// balls and the ground ball drops to its plane the same way. The first phase
// also holds a link between two resistors, which the escape hands on to its
// follow-up router. The second phase connects another pad to one of the
// escaped nets and leaves the escapes as they are.
test("grid_escape routes a fine-pitch ball grid through vias between its balls", async () => {
  const { circuit } = getTestFixture()
  const autoroutingPhaseIoStack = createAutoroutingPhaseIoStack(circuit)
  const solverStartedEvents: SolverStartedEvent[] = []
  circuit.on("solver:started", (event: SolverStartedEvent) => {
    solverStartedEvents.push(event)
  })
  circuit.add(
    <board
      width="14mm"
      height="8mm"
      layers={4}
      minTraceWidth="0.1mm"
      defaultTraceWidth="0.1mm"
      minTraceToPadEdgeClearance="0.09mm"
      minViaEdgeToPadEdgeClearance="0.09mm"
      minViaHoleDiameter="0.15mm"
      minViaPadDiameter="0.28mm"
    >
      <autoroutingphase
        phaseIndex={0}
        autorouter="grid_escape"
        fanoutRoutingLayers={["top", "inner2"]}
        fanoutPourNetMap={{ inner1: "GND" }}
      />
      <autoroutingphase phaseIndex={1} autorouter="auto_local" />
      <chip name="U1" footprint="bga36_grid6x6_p0.5mm_pad0.23mm_circularpads" />
      <resistor
        name="R1"
        resistance="1k"
        footprint="0402"
        pcbX={4.5}
        pcbY={1}
      />
      <resistor
        name="R2"
        resistance="1k"
        footprint="0402"
        pcbX={4.5}
        pcbY={-1}
      />
      <resistor
        name="R3"
        resistance="1k"
        footprint="0402"
        pcbX={-4.5}
        pcbY={1}
      />
      <resistor
        name="R4"
        resistance="1k"
        footprint="0402"
        pcbX={-4.5}
        pcbY={-1}
      />
      <trace
        name="GND_B2"
        from=".U1 > .pin8"
        to="net.GND"
        routingPhaseIndex={0}
      />
      <trace
        name="SIGNAL_A"
        from=".U1 > .pin15"
        to=".R1 > .pin1"
        routingPhaseIndex={0}
      />
      <trace
        name="SIGNAL_B"
        from=".U1 > .pin16"
        to=".R1 > .pin2"
        routingPhaseIndex={0}
      />
      <trace
        name="SIGNAL_C"
        from=".U1 > .pin21"
        to=".R2 > .pin1"
        routingPhaseIndex={0}
      />
      <trace
        name="SIGNAL_D"
        from=".U1 > .pin22"
        to=".R2 > .pin2"
        routingPhaseIndex={0}
      />
      <trace
        name="LINK"
        from=".R3 > .pin1"
        to=".R4 > .pin1"
        routingPhaseIndex={0}
      />
      <trace
        name="LATER"
        from=".R1 > .pin1"
        to=".R3 > .pin2"
        routingPhaseIndex={1}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(circuit.db.pcb_trace_error.list()).toEqual([])
  expect(circuit.db.pcb_pad_trace_clearance_error.list()).toEqual([])
  expect(circuit.db.pcb_via_clearance_error.list()).toEqual([])

  const gridEscapeEvents = solverStartedEvents.filter(
    (event) => event.solverName === "GridEscapeSolver",
  )
  expect(gridEscapeEvents).toHaveLength(1)
  expect(gridEscapeEvents[0]!.solverConstructorArgs[1]).toMatchObject({
    escapeLayers: ["top", "inner2"],
  })

  const routedSourceTraceIds = new Set(
    circuit.db.pcb_trace.list().map((trace) => trace.source_trace_id),
  )
  expect(
    circuit.db.source_trace
      .list()
      .filter((trace) => !routedSourceTraceIds.has(trace.source_trace_id)),
  ).toEqual([])
  const vias = circuit.db.pcb_via.list()
  expect(vias.filter((via) => via.to_layer === "inner1")).toHaveLength(1)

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
