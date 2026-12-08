import { expect, test } from "bun:test"
import type { SolverStartedEvent } from "lib/events"
import type { BusLanesAutorouter } from "lib/utils/autorouting/BusLanesAutorouter"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { MatchedBusPhaseSplitFixture } from "tests/repros/fixtures/matched-bus-phase-split.fixture"

test("the route bus-lanes plans for the next phase is the route that phase gets", async () => {
  const { circuit } = getTestFixture()
  const busLanesStarts: SolverStartedEvent[] = []
  circuit.on("solver:started", (event) => {
    if (event.solverName !== "BusLanesPipelineSolver") return
    busLanesStarts.push(structuredClone(event))
  })
  circuit.add(<MatchedBusPhaseSplitFixture constrainLength={false} />)
  await circuit.renderUntilSettled()

  const circuitJson = circuit.getCircuitJson()
  expect(
    circuitJson.filter((element) => element.type.endsWith("_error")),
  ).toEqual([])
  const [firstRouterOptions, secondRouterOptions] = busLanesStarts.map(
    (event) =>
      (
        event.solverConstructorArgs as ConstructorParameters<
          typeof BusLanesAutorouter
        >
      )[1],
  )
  // FIRST_DATA is told that SECOND_DATA will route DATA1, and nothing was
  // planned for it.
  expect(
    firstRouterOptions?.laterRoutingRequests?.map(
      (laterRoutingRequest) => laterRoutingRequest.connections.length,
    ),
  ).toEqual([1])
  expect(firstRouterOptions?.plannedRoute).toBeUndefined()
  // SECOND_DATA has no phase after it and receives the route FIRST_DATA
  // planned for DATA1.
  expect(secondRouterOptions?.laterRoutingRequests).toEqual([])
  const plannedTraces = secondRouterOptions?.plannedRoute?.traces ?? []
  expect(plannedTraces).toHaveLength(1)

  // The copper SECOND_DATA puts on the board is that plan, point for point
  // (board-world mm).
  const plannedPoints = plannedTraces[0]!.route.map((point) => ({
    x: point.x,
    y: point.y,
  }))
  const routedPointsByTrace = circuit.db.pcb_trace
    .list()
    .map((pcbTrace) =>
      pcbTrace.route.flatMap((point) =>
        point.route_type === "wire" ? [{ x: point.x, y: point.y }] : [],
      ),
    )
  expect(routedPointsByTrace).toHaveLength(2)
  expect(routedPointsByTrace).toContainEqual(plannedPoints)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
