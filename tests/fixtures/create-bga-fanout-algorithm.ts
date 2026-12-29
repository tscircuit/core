import { FixedTargetBgaFanoutSolver } from "@tscircuit/bga-fanout-solver"
import { getSingleLayerTerminalsSrjOrThrow } from "lib/utils/autorouting/getSingleLayerTerminalsSrjOrThrow"
import { createBasicAutorouter } from "tests/fixtures/createBasicAutorouter"

export const createBgaFanoutAlgorithm = createBasicAutorouter(async (input) => {
  const solver = new FixedTargetBgaFanoutSolver(
    getSingleLayerTerminalsSrjOrThrow(input, "BGA fanout"),
  )
  solver.solve()
  if (solver.failed || !solver.solved) {
    throw new Error(solver.error ?? "Fixed-target BGA fanout failed")
  }
  return solver.getOutput().traces
})
