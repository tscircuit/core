import { expect, test } from "bun:test"
import {
  type SolverStartedDetails,
  TscircuitAutorouter,
} from "lib/utils/autorouting/CapacityMeshAutorouter"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"

const simpleRouteJsonWithoutFixedTraces: SimpleRouteJson = {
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
  bounds: { minX: -5, maxX: 5, minY: -5, maxY: 5 },
}

test("a failed default pass without fixed traces is reported, not routed again", async () => {
  const startedSolvers: SolverStartedDetails[] = []
  const autorouter = new TscircuitAutorouter(
    simpleRouteJsonWithoutFixedTraces,
    {
      onSolverStarted: (details) => startedSolvers.push(details),
    },
  )
  ;(autorouter as any).solver = {
    solved: false,
    failed: true,
    error: "default pass failed",
    iterations: 0,
  }

  const error = await new Promise<Error>((resolve, reject) => {
    autorouter.on("complete", () => reject(new Error("unexpected complete")))
    autorouter.on("error", (ev) => resolve(ev.error))
    autorouter.start()
  })

  expect(error.message).toContain("default pass failed")
  expect(startedSolvers).toHaveLength(1)
})
