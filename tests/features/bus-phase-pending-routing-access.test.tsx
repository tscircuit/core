import { expect, test } from "bun:test"
import { getTestFixture } from "../fixtures/get-test-fixture"
import { getBusLanesInputFromSrj } from "lib/utils/autorouting/get-bus-lanes-input-from-srj"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"
import {
  BusLanesPipelineSolver,
  type BusLanesPipelineOptions,
  exteriorPairSpacingReports,
  pairLengthReports,
} from "@tscircuit/bus-lanes-solver"

test("a Core phase plans its later pair with the declared coupling rules", async () => {
  const { circuit } = getTestFixture()
  const requests: SimpleRouteJson[] = []
  const solverOptions: BusLanesPipelineOptions[] = []
  circuit.on("solver:started", (event) => {
    if (event.solverName === "BusLanesPipelineSolver") {
      solverOptions.push(
        event.solverConstructorArgs[1] as BusLanesPipelineOptions,
      )
    }
  })
  circuit.on("autorouting:start", (event) =>
    requests.push(event.simpleRouteJson),
  )
  circuit.add(
    <board
      width={24}
      height={18}
      layers={4}
      autorouter="bus_lanes"
      routeRemaining={false}
    >
      <resistor name="R1" resistance="1k" footprint="1206" pcbX={-7} pcbY={5} />
      <resistor name="R2" resistance="1k" footprint="1206" pcbX={7} pcbY={5} />
      <chip name="U1" footprint="soic8" pcbRotation={180} pcbX={-6} pcbY={-1} />
      <chip name="U2" footprint="soic8" pcbX={6} pcbY={-1} />
      <trace
        name="FIRST"
        thickness={0.115}
        from="R1.pin2"
        to="R2.pin1"
        routingPhaseIndex={0}
      />
      <trace
        name="P"
        thickness={0.106}
        from="U1.pin4"
        to="U2.pin1"
        routingPhaseIndex={1}
      />
      <trace
        name="N"
        thickness={0.106}
        from="U1.pin3"
        to="U2.pin2"
        routingPhaseIndex={1}
      />
      <bus
        name="FIRST_BUS"
        connections={["FIRST"]}
        routingPhaseIndex={0}
        pcbAllowedLayers={["top"]}
        pcbTraceWidth={0.115}
      />
      <bus
        name="PAIR_BUS"
        connections={["P", "N"]}
        routingPhaseIndex={1}
        pcbAllowedLayers={["top"]}
        pcbTraceWidth={0.106}
      />
      <differentialpair
        name="PAIR"
        positiveConnection="P"
        negativeConnection="N"
        maxLengthSkew={0.1}
        pcbTraceGap={1.164}
        maxUncoupledLength={2}
      />
      <pcbnotetext
        text="Phase 0 preserves the later pair"
        pcbY={7.2}
        fontSize={0.7}
      />
      <pcbnotetext
        text="Pair: 0.1 mm skew, 2 mm uncoupled limit"
        pcbY={-5.2}
        fontSize={0.6}
      />
      <autoroutingphase
        name="FIRST_PHASE"
        phaseIndex={0}
        autorouter="bus_lanes"
        connections={["FIRST"]}
        minTraceWidth={0.115}
      />
      <autoroutingphase
        name="LATER_PHASE"
        phaseIndex={1}
        autorouter="bus_lanes"
        connections={["P", "N"]}
        minTraceWidth={0.106}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(requests).toHaveLength(2)
  expect(solverOptions[1]?.singleCarrier?.fixedConnections).toEqual(
    requests[0].connections,
  )
  expect(requests[0].pendingRoutingAccess?.[0]?.connections).toEqual(
    requests[1].connections,
  )
  expect(requests[0].pendingRoutingAccess?.[0]?.buses).toEqual(
    requests[1].buses,
  )
  expect(requests[0].pendingRoutingAccess?.[0]?.differentialPairs).toEqual(
    requests[1].differentialPairs,
  )
  expect(
    requests[0].pendingRoutingAccess?.[0]?.drcTolerances?.minTraceWidth,
  ).toBe(0.106)
  const first = getBusLanesInputFromSrj(requests[0])
  expect(first.pendingRoutingAccess?.[0]?.differentialPairs).toHaveLength(1)
  const solver = new BusLanesPipelineSolver(first, { maxRoutingTimeMs: 30000 })
  solver.solve()
  expect(solver.solved).toBe(true)
  expect(solver.nextRequestPlannedRoute).toBeDefined()
  const later = getBusLanesInputFromSrj(requests[1])
  const planned = solver.nextRequestPlannedRoute!.traces
  const next = new BusLanesPipelineSolver(
    {
      ...later,
      traces: solver.traces,
      plannedRoute: solver.nextRequestPlannedRoute,
    },
    { maxRoutingTimeMs: 30000 },
  )
  next.solve()
  expect(next.solved).toBe(true)
  expect(next.stats.reusedPlannedRoute).toBe(true)
  expect(pairLengthReports(later, planned)).toMatchObject([
    { matched: true, toleranceMm: 0.1 },
  ])
  expect(exteriorPairSpacingReports(later, planned)).toMatchObject([
    { applicable: true, matched: true, separatedExteriorLengthMm: 0 },
  ])
  expect(circuit.db.pcb_trace.list()).toHaveLength(3)
  expect(circuit.db.pcb_trace_error.list()).toEqual([])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showDebugObjects: false,
  })
})
