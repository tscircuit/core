import { expect, test } from "bun:test"
import {
  type SolverStartedDetails,
  TscircuitAutorouter,
} from "lib/utils/autorouting/CapacityMeshAutorouter"
import { routeWithFixedTrace } from "tests/fixtures/autorouter-strict-retry/route-with-fixed-trace"

test("solveSync routes a failed default pass over fixed traces again with them enforced", () => {
  const startedSolvers: SolverStartedDetails[] = []
  const autorouter = new TscircuitAutorouter(
    structuredClone(routeWithFixedTrace),
    { onSolverStarted: (details) => startedSolvers.push(details) },
  )
  const failingSolver = {
    solved: false,
    failed: false,
    error: null as string | null,
    iterations: 0,
    solve: () => {
      failingSolver.failed = true
      failingSolver.error = "default pass failed"
    },
  }
  ;(autorouter as any).solver = failingSolver

  const traces = autorouter.solveSync()

  expect(
    startedSolvers.map(
      (details) =>
        details.solverParams.options.strictFixedCopperClearance ?? false,
    ),
  ).toEqual([false, true])
  expect(traces.length).toBeGreaterThan(0)
})
