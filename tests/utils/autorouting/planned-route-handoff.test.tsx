import { expect, test } from "bun:test"
import type { Trace } from "@tscircuit/bus-lanes-solver"
import type {
  AutorouterCompleteEvent,
  AutorouterErrorEvent,
  AutorouterProgressEvent,
  GenericLocalAutorouter,
} from "lib/utils/autorouting/GenericLocalAutorouter"
import type {
  SimpleRouteConnection,
  SimpleRouteJson,
  SimplifiedPcbTrace,
} from "lib/utils/autorouting/SimpleRouteJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

function getStraightTraces(connections: SimpleRouteConnection[]): Trace[] {
  return connections.map((connection) => ({
    type: "pcb_trace" as const,
    pcb_trace_id: `${connection.name}_routed`,
    connection_name: connection.name,
    route: connection.pointsToConnect.map((point) => ({
      route_type: "wire" as const,
      x: point.x,
      y: point.y,
      layer: point.layer,
      width: 0.2,
    })),
  }))
}

/** A router that routes straight wires and, like a router that looks ahead,
 * also plans the next request and returns that plan when it completes. */
class PlanningAutorouter implements GenericLocalAutorouter {
  isRouting = false
  private emitComplete?: (event: AutorouterCompleteEvent) => void
  constructor(public input: SimpleRouteJson) {}
  start(): void {
    const [nextRequest] = this.input.pendingRoutingAccess ?? []
    setTimeout(() => {
      this.emitComplete?.({
        type: "complete",
        traces: getStraightTraces(this.input.connections),
        nextRequestPlannedRoute: nextRequest && {
          requestKey: `planned by ${this.input.connections[0]!.name}`,
          traces: getStraightTraces(nextRequest.connections),
        },
      })
    }, 0)
  }
  stop(): void {}
  on(
    event: "complete" | "error" | "progress",
    callback:
      | ((event: AutorouterCompleteEvent) => void)
      | ((event: AutorouterErrorEvent) => void)
      | ((event: AutorouterProgressEvent) => void),
  ): void {
    if (event === "complete")
      this.emitComplete = callback as (event: AutorouterCompleteEvent) => void
  }
  solveSync(): SimplifiedPcbTrace[] {
    throw new Error("PlanningAutorouter only routes asynchronously")
  }
}

test("a router's plan for the next phase is handed to that phase's request", async () => {
  const { circuit } = getTestFixture()
  const requests: SimpleRouteJson[] = []
  circuit.add(
    <board
      width={20}
      height={12}
      autorouter={{
        algorithmFn: async (simpleRouteJson: SimpleRouteJson) => {
          requests.push(structuredClone(simpleRouteJson))
          return new PlanningAutorouter(simpleRouteJson)
        },
      }}
    >
      <resistor name="L0" resistance="1k" footprint="0402" pcbX={-6} pcbY={3} />
      <resistor name="R0" resistance="1k" footprint="0402" pcbX={6} pcbY={3} />
      <resistor
        name="L1"
        resistance="1k"
        footprint="0402"
        pcbX={-6}
        pcbY={-3}
      />
      <resistor name="R1" resistance="1k" footprint="0402" pcbX={6} pcbY={-3} />
      <trace from="L0.1" to="R0.1" routingPhaseIndex={0} />
      <trace from="L1.1" to="R1.1" routingPhaseIndex={1} />
      <autoroutingphase phaseIndex={0} />
      <autoroutingphase phaseIndex={1} />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  const [first, second] = requests
  // Nothing planned the first request; the first router planned the second.
  expect(first!.plannedRoute).toBeUndefined()
  expect(second!.plannedRoute).toEqual({
    requestKey: `planned by ${first!.connections[0]!.name}`,
    traces: getStraightTraces(second!.connections),
  })
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
