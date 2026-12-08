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
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"

test("native H3 byte 0 router is told nothing about the later phases", async () => {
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
  // The router is built from the byte 0 request alone.
  expect(busLanesStarts[0]!.solverConstructorArgs).toHaveLength(1)
  const phaseSimpleRouteJson: SimpleRouteJson = busLanesStarts[0]!.solverParams
  expect(phaseSimpleRouteJson.connections).toHaveLength(8)
  expect(circuit.db.pcb_smtpad.list()).toHaveLength(445)
  expect(circuit.db.source_net.list()).toHaveLength(53)
  expect(circuit.db.pcb_trace.list()).toHaveLength(0)
  expect(circuit.db.pcb_via.list()).toHaveLength(0)
  expect(
    circuit.db.pcb_autorouting_error.list().map((error) => error.message),
  ).toEqual([stopAfterCapture])

  await expect(
    getH3RoutingPhaseIntentSnapshot({
      circuitJson: circuit.getCircuitJson(),
      phaseSimpleRouteJson,
      laterPhaseConnections: [],
    }),
  ).toMatchSvgSnapshot(import.meta.path, "h3-routing-phase-future-intent-pcb", {
    diffThresholdPercent: 0,
  })
}, 60_000)
