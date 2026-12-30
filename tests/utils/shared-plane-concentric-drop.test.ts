import { expect, test } from "bun:test"
import { NegotiatedRoutingSolver } from "@tscircuit/capacity-autorouter"
import { exportBranches } from "lib/utils/autorouting/shared-plane-routing/export-branches"
import { getProblem } from "lib/utils/autorouting/shared-plane-routing/make-problem"

test("a ground drop uses the round land center even between grid points", () => {
  const pins = [
    { id: "a", x: 0, y: 0, layers: ["top"] },
    { id: "b", x: 1.02, y: 0, layers: ["top"] },
  ]
  const connection = {
    name: "GND",
    pointsToConnect: pins.map(({ x, y, id }) => ({
      x,
      y,
      layer: "top",
      pcb_port_id: id,
    })),
  }
  const group = {
    key: "GND",
    pins,
    width: 0.1,
    plane: "inner1",
    requests: [{ stage: 0, connection }],
  }
  const input = {
    layerCount: 4,
    allowViaInPad: true,
    minTraceWidth: 0.1,
    minViaPadDiameter: 0.25,
    minViaHoleDiameter: 0.15,
    defaultObstacleMargin: 0.1,
    minViaEdgeToPadEdgeClearance: 0.15,
    minTraceToPadEdgeClearance: 0.115,
    minBoardEdgeClearance: 0.3,
    minTraceToHoleEdgeClearance: 0.4,
    connections: [connection],
    obstacles: [
      ...pins.map(({ id, x, y, layers }) => ({
        type: "rect" as const,
        shape: "circle" as const,
        center: { x, y },
        width: 0.25,
        height: 0.25,
        layers,
        circuitJsonMetadata: { pcb_smtpad_id: id, pcb_port_id: id },
        connectedTo: ["GND"],
      })),
      {
        type: "rect" as const,
        isCopperPour: true,
        layers: ["inner1"],
        width: 6,
        height: 6,
        center: { x: 0, y: 0 },
        connectedTo: ["GND"],
      },
    ],
    bounds: { minX: -3, minY: -3, maxX: 3, maxY: 3 },
    outline: [
      { x: -3, y: -3 },
      { x: 3, y: -3 },
      { x: 3, y: 3 },
      { x: -3, y: 3 },
    ],
  }
  const request = { input, phases: [{ srj: input }], elements: [] }
  const options = {
    request,
    groups: [group],
    allLayers: ["top", "inner1", "inner2", "bottom"],
  }
  const problem = getProblem(options)
  expect(problem.board.clearance).toBe(0.1)
  expect(problem.board.viaClearance).toBe(0.15)
  const solver = new NegotiatedRoutingSolver(problem)
  solver.solve()
  const [paths] = exportBranches({ grid: solver.grid, ...options })
  const vias = paths.flatMap((path) =>
    path.route.filter((p) => p.route_type === "via"),
  )
  expect(vias.map(({ x, y }) => [x, y])).toEqual([
    [0, 0],
    [1.02, 0],
  ])
})
