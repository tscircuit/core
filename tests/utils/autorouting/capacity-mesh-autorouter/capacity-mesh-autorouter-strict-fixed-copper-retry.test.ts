import { expect, test } from "bun:test"
import {
  type SolverStartedDetails,
  TscircuitAutorouter,
} from "lib/utils/autorouting/CapacityMeshAutorouter"
import { routeWithFixedTrace } from "tests/fixtures/autorouter-strict-retry/route-with-fixed-trace"

test("a failed default pass over fixed traces is routed again with them enforced", async () => {
  const startedSolvers: SolverStartedDetails[] = []
  const autorouter = new TscircuitAutorouter(
    structuredClone(routeWithFixedTrace),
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
