import { expect, test } from "bun:test"
import { NegotiatedRoutingSolver } from "@tscircuit/capacity-autorouter"
import { getProblem } from "lib/utils/autorouting/shared-plane-routing/make-problem"
import { exportBranches } from "lib/utils/autorouting/shared-plane-routing/export-branches"

test("a branch cannot double back over the center of its own terminal", () => {
  const pins = [
    { id: "a", x: -1.98, y: 0, layers: ["top"] },
    { id: "b", x: 1.98, y: 0, layers: ["top"] },
  ]
  const connection = {
    name: "data",
    pointsToConnect: pins.map((p) => ({
      x: p.x,
      y: p.y,
      layer: "top",
      pcb_port_id: p.id,
    })),
  }
  const group = {
    key: "data",
    pins,
    width: 0.1,
    requests: [{ stage: 0, connection }],
  }
  const input = {
    layerCount: 2,
    minTraceWidth: 0.1,
    minViaPadDiameter: 0.4,
    minTraceToPadEdgeClearance: 0.1,
    minBoardEdgeClearance: 0.2,
    minTraceToHoleEdgeClearance: 0.25,
    connections: [connection],
    obstacles: [
      {
        type: "rect" as const,
        center: { x: 0, y: 2 },
        layers: ["top"],
        width: 1,
        height: 1,
        connectedTo: [],
      },
    ],
    bounds: { minX: -5, minY: -4, maxX: 5, maxY: 4 },
    outline: [
      { x: -5, y: -4 },
      { x: 5, y: -4 },
      { x: 5, y: 4 },
      { x: -5, y: 4 },
    ],
  }
  const request = { input, phases: [{ srj: input }], elements: [] }
  const options = { request, groups: [group], allLayers: ["top", "bottom"] }
  const solver = new NegotiatedRoutingSolver(getProblem(options))
  solver.solve()
  const [paths] = exportBranches({ grid: solver.grid, ...options })
  const xs = paths[0].route.map((point) => point.x)
  expect(xs).toHaveLength(2)
  expect(xs.sort((a, b) => a - b)).toEqual([-1.98, 1.98])
})
