import { expect, test } from "bun:test"
import type { SolverStartedEvent } from "lib/events"
import type { BusLanesAutorouter } from "lib/utils/autorouting/BusLanesAutorouter"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { SignalTerminal } from "tests/repros/fixtures/matched-bus-phase-split.fixture"

test("a router is told the DRC tolerances the next phase sets", async () => {
  const { circuit } = getTestFixture()
  const busLanesStarts: SolverStartedEvent[] = []
  const stopAfterCapture =
    "Stopped deliberately after capturing the first router start"
  circuit.on("solver:started", (event) => {
    if (event.solverName !== "BusLanesPipelineSolver") return
    busLanesStarts.push(structuredClone(event))
    throw new Error(stopAfterCapture)
  })
  // PCB coordinates are board-world points in mm: +X right and +Y up.
  circuit.add(
    <board
      width={30}
      height={18}
      schematicDisabled
      routeRemaining={false}
      layers={2}
      minTraceWidth={0.15}
    >
      <SignalTerminal name="TX0" pcbX={-10} pcbY={3} />
      <SignalTerminal name="RX0" pcbX={10} pcbY={3} />
      <SignalTerminal name="TX1" pcbX={-10} pcbY={-3} />
      <SignalTerminal name="RX1" pcbX={10} pcbY={-3} />
      <trace name="DATA0" from="TX0.pin1" to="RX0.pin1" routingPhaseIndex={0} />
      <trace name="DATA1" from="TX1.pin1" to="RX1.pin1" routingPhaseIndex={1} />
      <autoroutingphase
        name="FIRST_DATA"
        phaseIndex={0}
        autorouter="bus_lanes"
      />
      <autoroutingphase
        name="SECOND_DATA"
        phaseIndex={1}
        autorouter="bus_lanes"
        minTraceWidth={0.4}
        minTraceToPadEdgeClearance={0.3}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(
    circuit.db.pcb_autorouting_error.list().map((error) => error.message),
  ).toEqual([stopAfterCapture])
  expect(busLanesStarts).toHaveLength(1)
  const [phaseSimpleRouteJson, routerOptions] = busLanesStarts[0]!
    .solverConstructorArgs as ConstructorParameters<typeof BusLanesAutorouter>
  // FIRST_DATA routes under the board's own rules.
  expect(phaseSimpleRouteJson.minTraceWidth).toBe(0.15)
  const laterRoutingRequests = routerOptions?.laterRoutingRequests ?? []
  expect(laterRoutingRequests).toHaveLength(1)
  // SECOND_DATA's wider traces and larger pad clearance come with its request.
  expect(laterRoutingRequests[0]!.drcTolerances).toMatchObject({
    minTraceWidth: 0.4,
    minTraceToPadEdgeClearance: 0.3,
  })
  expect(laterRoutingRequests[0]!.connections).toHaveLength(1)
  expect(laterRoutingRequests[0]!.connections[0]).toMatchObject({ width: 0.4 })
})
