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

test("OrangeCrab's length-matched data byte routers keep escape sites for the control bus", async () => {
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
  circuit.on("solver:started", (event) => {
    if (event.solverName !== "BusLanesPipelineSolver") return
    busLanesStarts.push(structuredClone(event))
  })
  circuit.add(<NativeDdrMatchedBoard source={source} />)
  await circuit.renderUntilSettled()

  const busLanesRouterArgs = busLanesStarts.map(
    (busLanesStart) =>
      busLanesStart.solverConstructorArgs as ConstructorParameters<
        typeof BusLanesAutorouter
      >,
  )
  // The two data bytes and the control bus are length-matched buses, so each
  // router keeps escape sites free for the pads later phases connect.
  expect(
    busLanesRouterArgs.map(([phaseSimpleRouteJson, routerOptions]) => ({
      connections: phaseSimpleRouteJson.connections.length,
      maxLengthSkews: phaseSimpleRouteJson.buses?.map(
        (bus) => bus.maxLengthSkew,
      ),
      laterConnections: routerOptions?.laterRoutingRequests?.map(
        (laterRoutingRequest) => laterRoutingRequest.connections.length,
      ),
      reserveEscapeSites: routerOptions?.reserveEscapeSites,
    })),
  ).toEqual([
    {
      connections: 11,
      maxLengthSkews: [1],
      laterConnections: [11, 25, 3],
      reserveEscapeSites: true,
    },
    {
      connections: 11,
      maxLengthSkews: [1],
      laterConnections: [25, 3],
      reserveEscapeSites: true,
    },
    {
      connections: 25,
      maxLengthSkews: [0.2521820000000002],
      laterConnections: [3],
      reserveEscapeSites: true,
    },
  ])
  // Every phase routes: all 50 DDR nets.
  expect(circuit.db.source_net.list()).toHaveLength(50)
  expect(circuit.db.pcb_trace.list()).toHaveLength(52)
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    backgroundColor: "white",
    width: 1400,
    height: 1000,
    shouldDrawErrors: false,
    shouldDrawRatsNest: false,
    showPcbGroups: false,
    showDebugObjects: false,
  })
}, 120_000)
