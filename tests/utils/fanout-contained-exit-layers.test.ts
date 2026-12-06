import { expect, test } from "bun:test"
import { getFanoutSolverBuses } from "lib/utils/autorouting/FanoutAutorouter"

test("contained timing groups retain a distinct fanout exit layer", () => {
  // Exit hints are board-world points in mm: +X right, +Y up, +Z above
  // (right-handed).
  const buses = [
    {
      busId: "DATA",
      connectionNames: ["D0", "D1"],
      connectionExitTargets: { D0: { x: 1, y: 0, layer: "top" } },
    },
    {
      busId: "D0_WINDOW",
      connectionNames: ["D0"],
      minLength: 8,
      maxLength: 14,
      connectionExitTargets: { D0: { x: 1, y: 0, layer: "bottom" } },
    },
  ]
  expect(getFanoutSolverBuses(buses)).toHaveLength(2)
})
