import { expect, test } from "bun:test"
import "tests/fixtures/extend-expect-any-svg"
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { gunzipSync } from "node:zlib"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import {
  NativeDdrRoutingBoard,
  type NativeDdrSource,
} from "tests/fixtures/native-ddr-routing-board"
import { getH3RoutingPhaseIntentSnapshot } from "tests/fixtures/h3-routing-phase-intent/snapshot"
import type { SolverStartedEvent } from "lib/events"
import type { BusLanesAutorouter } from "lib/utils/autorouting/BusLanesAutorouter"

test("native H3 byte 0 router is told what every later phase will route", async () => {
  const fixtureBytes = readFileSync(
    new URL(
      "../fixtures/h3-routing-phase-intent/source.json.gz",
      import.meta.url,
    ),
  )
  expect(createHash("sha256").update(fixtureBytes).digest("hex")).toBe(
    "5eb3790b04c95ea93001e979bc8d4823b43573532d899a94588a946a5176a209",
  )
  const source: NativeDdrSource = JSON.parse(
    gunzipSync(fixtureBytes).toString("utf8"),
  )
  const { circuit } = getTestFixture()
  const busLanesStarts: SolverStartedEvent[] = []
  const stopAfterCapture =
    "Stopped deliberately after capturing the H3 byte 0 router start"
  circuit.on("solver:started", (event) => {
    if (event.solverName !== "BusLanesPipelineSolver") return
    busLanesStarts.push(structuredClone(event))
    throw new Error(stopAfterCapture)
  })
  circuit.add(<NativeDdrRoutingBoard source={source} />)
  await circuit.renderUntilSettled()

  expect(busLanesStarts).toHaveLength(1)
  // The router is built from the byte 0 request and what Core tells it
  // beside that request.
  const [phaseSimpleRouteJson, routerOptions] = busLanesStarts[0]!
    .solverConstructorArgs as ConstructorParameters<typeof BusLanesAutorouter>
  expect(phaseSimpleRouteJson.connections).toHaveLength(8)
  expect(circuit.db.pcb_smtpad.list()).toHaveLength(445)
  expect(circuit.db.source_net.list()).toHaveLength(53)
  expect(circuit.db.pcb_trace.list()).toHaveLength(0)
  expect(circuit.db.pcb_via.list()).toHaveLength(0)
  expect(
    circuit.db.pcb_autorouting_error.list().map((error) => error.message),
  ).toEqual([stopAfterCapture])

  const laterRoutingRequests = routerOptions?.laterRoutingRequests ?? []
  expect(
    laterRoutingRequests.map(
      (laterRoutingRequest) => laterRoutingRequest.connections.length,
    ),
  ).toEqual([8, 37])
  const laterPhaseConnections = laterRoutingRequests.flatMap(
    (laterRoutingRequest) => laterRoutingRequest.connections,
  )
  const laterNetNames = new Set(
    source.traces
      .filter((trace) => trace.group !== "byte0")
      .map((trace) => trace.name),
  )
  const laterSourceNetIds = circuit.db.source_net
    .list()
    .filter((net) => laterNetNames.has(net.name!))
    .map((net) => net.source_net_id)
  expect(laterSourceNetIds).toHaveLength(45)
  expect(
    new Set(laterPhaseConnections.map((connection) => connection.name)),
  ).toEqual(new Set(laterSourceNetIds))
  await expect(
    getH3RoutingPhaseIntentSnapshot({
      circuitJson: circuit.getCircuitJson(),
      phaseSimpleRouteJson,
      laterPhaseConnections,
    }),
  ).toMatchSvgSnapshot(import.meta.path, "h3-routing-phase-future-intent-pcb", {
    diffThresholdPercent: 0,
  })
}, 60_000)
