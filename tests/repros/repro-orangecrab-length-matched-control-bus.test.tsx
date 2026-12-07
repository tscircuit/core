import { expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { gunzipSync } from "node:zlib"
import type { SolverStartedEvent } from "lib/events"
import type { BusLanesAutorouter } from "lib/utils/autorouting/BusLanesAutorouter"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import {
  NativeDdrMatchedBoard,
  type NativeDdrMatchedSource,
} from "tests/fixtures/native-ddr-matched-board"

test("OrangeCrab's length-matched data byte routers are not told to keep escape sites for the control bus", async () => {
  const source: NativeDdrMatchedSource = JSON.parse(
    gunzipSync(
      readFileSync(
        new URL(
          "./circuits/orangecrab.json.gz",
          import.meta.resolve("@tscircuit/core-ddr-benchmark/package.json"),
        ),
      ),
    ).toString("utf8"),
  )
  const { circuit } = getTestFixture()
  const busLanesStarts: SolverStartedEvent[] = []
  // Byte 1's router does not return. Once byte 1 is routed it plans the
  // control bus on the board the two tuned bytes leave, where three control
  // balls have no escape via site. That search was stopped after five
  // minutes, so the test stops when byte 1's router starts.
  const stopAtByte1 =
    "Stopped deliberately when the OrangeCrab byte 1 router starts"
  circuit.on("solver:started", (event) => {
    if (event.solverName !== "BusLanesPipelineSolver") return
    busLanesStarts.push(structuredClone(event))
    if (busLanesStarts.length === 2) throw new Error(stopAtByte1)
  })
  circuit.add(<NativeDdrMatchedBoard source={source} />)
  await circuit.renderUntilSettled()

  const busLanesRouterArgs = busLanesStarts.map(
    (busLanesStart) =>
      busLanesStart.solverConstructorArgs as ConstructorParameters<
        typeof BusLanesAutorouter
      >,
  )
  // Both data bytes are length-matched buses with the control bus still to
  // route, and neither router is asked to keep escape sites for it.
  expect(
    busLanesRouterArgs.map(([phaseSimpleRouteJson, routerOptions]) => ({
      connections: phaseSimpleRouteJson.connections.length,
      maxLengthSkews: phaseSimpleRouteJson.buses?.map(
        (bus) => bus.maxLengthSkew,
      ),
      laterConnections: routerOptions?.laterRoutingRequests?.map(
        (laterRoutingRequest) => laterRoutingRequest.connections.length,
      ),
      routerOptionNames: Object.keys(routerOptions ?? {}),
    })),
  ).toEqual([
    {
      connections: 11,
      maxLengthSkews: [1],
      laterConnections: [11, 25, 3],
      routerOptionNames: ["laterRoutingRequests", "plannedRoute"],
    },
    {
      connections: 11,
      maxLengthSkews: [1],
      laterConnections: [25, 3],
      routerOptionNames: ["laterRoutingRequests", "plannedRoute"],
    },
  ])
  // Byte 0 is the only routed phase: 11 of the 50 DDR nets.
  expect(circuit.db.source_net.list()).toHaveLength(50)
  expect(circuit.db.pcb_trace.list()).toHaveLength(11)
  expect(
    circuit.db.pcb_autorouting_error.list().map((error) => error.message),
  ).toEqual([stopAtByte1])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    backgroundColor: "white",
    width: 1400,
    height: 1000,
    shouldDrawErrors: false,
    shouldDrawRatsNest: false,
    showPcbGroups: false,
    showDebugObjects: false,
  })
}, 60_000)
