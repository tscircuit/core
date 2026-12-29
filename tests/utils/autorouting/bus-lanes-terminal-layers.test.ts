import { BusLanesPipelineSolver } from "@tscircuit/bus-lanes-solver"
import { expect, test } from "bun:test"
import { getBusLanesInputFromSrj } from "lib/utils/autorouting/get-bus-lanes-input-from-srj"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"

test("bus lanes can reach a plated terminal on its second layer", () => {
  const input: SimpleRouteJson = {
    layerCount: 2,
    minTraceWidth: 0.15,
    bounds: { minX: -5, minY: -5, maxX: 5, maxY: 5 },
    obstacles: [],
    connections: [
      {
        name: "signal",
        pointsToConnect: [
          { x: -2, y: 0, layers: ["top", "bottom"], pcb_port_id: "pin" },
          { x: 2, y: 0, layer: "bottom", pcb_port_id: "pad" },
        ],
      },
    ],
    buses: [
      { busId: "data", connectionNames: ["signal"], allowedLayers: ["bottom"] },
    ],
  }
  const solver = new BusLanesPipelineSolver(getBusLanesInputFromSrj(input))
  solver.solve()
  expect(solver.solved).toBe(true)
  expect(solver.traces[0].route).toMatchObject([
    { route_type: "wire", layer: "bottom", x: -2 },
    { route_type: "wire", layer: "bottom", x: 2 },
  ])
  expect(input.connections[0].pointsToConnect[0]).not.toHaveProperty("layer")
})
