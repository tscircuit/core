import { expect, test } from "bun:test"
import {
  type SolverStartedDetails,
  TscircuitAutorouter,
} from "lib/utils/autorouting/CapacityMeshAutorouter"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"

const simpleRouteJsonWithFixedTrace: SimpleRouteJson = {
  layerCount: 2,
  minTraceWidth: 0.2,
  obstacles: [],
  connections: [
    {
      name: "conn1",
      pointsToConnect: [
        { x: -2, y: -2, layer: "top" },
        { x: 2, y: -2, layer: "top" },
      ],
    },
  ],
  traces: [
    {
      type: "pcb_trace",
      pcb_trace_id: "saved_trace",
      connection_name: "saved_net",
      isFixed: true,
      route: [
        { route_type: "wire", x: -3, y: 3, width: 0.2, layer: "top" },
        { route_type: "wire", x: 3, y: 3, width: 0.2, layer: "top" },
      ],
    },
  ],
  bounds: { minX: -5, maxX: 5, minY: -5, maxY: 5 },
}

test("a failed default pass over fixed traces is routed again with them enforced", async () => {
  const startedSolvers: SolverStartedDetails[] = []
  const autorouter = new TscircuitAutorouter(simpleRouteJsonWithFixedTrace, {
    onSolverStarted: (details) => startedSolvers.push(details),
  })
  ;(autorouter as any).solver = {
    solved: false,
    failed: true,
    error: "default pass failed",
    iterations: 0,
  }

  const traces = await new Promise<unknown[]>((resolve, reject) => {
    autorouter.on("complete", (ev) => resolve(ev.traces))
    autorouter.on("error", (ev) => reject(ev.error))
    autorouter.start()
  })

  expect(
    startedSolvers.map(
      (details) =>
        details.solverParams.options.strictFixedCopperClearance ?? false,
    ),
  ).toEqual([false, true])
  expect(traces.length).toBeGreaterThan(0)
})
