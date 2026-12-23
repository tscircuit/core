import { expect, test } from "bun:test"
import { prepareGrid } from "@tscircuit/capacity-autorouter"
import { getProblem } from "lib/utils/autorouting/shared-plane-routing/make-problem"
import type { Request } from "lib/utils/autorouting/shared-plane-routing/terminals"

test("a rotated rectangular pad blocks its long axis beyond 90 degrees", () => {
  const request: Request = {
    input: {
      layerCount: 2,
      minTraceWidth: 0.1,
      minTraceToPadEdgeClearance: 0.13,
      minViaPadDiameter: 0.3,
      minBoardEdgeClearance: 0.2,
      minTraceToHoleEdgeClearance: 0.25,
      bounds: { minX: -2, minY: -2, maxX: 2, maxY: 2 },
      outline: [
        { x: -2, y: -2 },
        { x: 2, y: -2 },
        { x: 2, y: 2 },
        { x: -2, y: 2 },
      ],
      connections: [],
      obstacles: [
        {
          type: "rect",
          center: { x: 0, y: 0 },
          width: 2,
          height: 0.4,
          ccwRotationDegrees: 135,
          layers: ["top"],
          connectedTo: [],
        },
      ],
    },
    phases: [],
    elements: [],
  }
  const pins = [{ id: "a", x: -1.5, y: 0, layers: ["top"] }]
  const problem = getProblem({
    request,
    groups: [{ key: "data", pins, requests: [], width: 0.1 }],
    allLayers: ["top", "bottom"],
  })
  const grid = prepareGrid(problem)
  expect(grid.pad[grid.index({ x: -0.5, y: 0.5 })]).toBe(-1)
  expect(grid.pad[grid.index({ x: 0.5, y: 0.5 })]).toBe(0)
})
