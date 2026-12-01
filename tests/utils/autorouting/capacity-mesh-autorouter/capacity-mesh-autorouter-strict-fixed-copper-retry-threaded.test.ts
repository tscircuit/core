import { expect, test } from "bun:test"
import {
  type SolverStartedDetails,
  TscircuitAutorouter,
} from "lib/utils/autorouting/CapacityMeshAutorouter"
import { routeWithFixedTrace } from "tests/fixtures/autorouter-strict-retry/route-with-fixed-trace"

test("threaded routing runs a failed default pass over fixed traces again with them enforced", async () => {
  const startedSolvers: SolverStartedDetails[] = []
  const autorouter = new TscircuitAutorouter(
    structuredClone(routeWithFixedTrace),
    {
      platformConfig: { autorouterThreads: 2 },
      onSolverStarted: (details) => startedSolvers.push(details),
    },
  )
  const failingSolver = {
    solved: false,
    failed: false,
    error: null as string | null,
    iterations: 0,
    progress: 0,
    solveAsync: async (): Promise<void> => {
      failingSolver.failed = true
      failingSolver.error = "default pass failed"
    },
  }
  ;(autorouter as any).solver = failingSolver

  const traces = await new Promise<unknown[]>((resolve, reject) => {
    autorouter.on("complete", (event) => resolve(event.traces))
    autorouter.on("error", (event) => reject(event.error))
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
