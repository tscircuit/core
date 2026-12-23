import { expect, test } from "bun:test"
import { getProblem } from "lib/utils/autorouting/shared-plane-routing/make-problem"
import type { Request } from "lib/utils/autorouting/shared-plane-routing/terminals"

test("a supply cutout leaves the ground plane available at the same position", () => {
  const allLayers = ["top", "inner1", "inner2", "bottom"]
  const center = { x: 0, y: 0 }
  const request: Request = {
    input: {
      layerCount: 4,
      minTraceWidth: 0.1,
      minTraceToPadEdgeClearance: 0.1,
      bounds: { minX: -5, maxX: 5, minY: -5, maxY: 5 },
      connections: [],
      obstacles: [
        {
          type: "rect",
          connectedTo: ["ground"],
          center,
          width: 1,
          height: 1,
          layers: ["top"],
        },
        ...["ground", "power"].map((name, index) => ({
          type: "rect" as const,
          isCopperPour: true,
          connectedTo: [name],
          center,
          width: 10,
          height: 10,
          layers: [allLayers[index + 1]],
        })),
      ],
    },
    phases: [],
    elements: [
      {
        type: "pcb_keepout",
        pcb_keepout_id: "cutout",
        shape: "rect",
        layers: ["inner2"],
        center,
        width: 2,
        height: 2,
        allow_traces: true,
        allow_placements: true,
      },
    ],
  }
  const { board } = getProblem({
    request,
    allLayers,
    groups: [
      { key: "ground", plane: "inner1", pins: [], requests: [], width: 0.1 },
    ],
  })
  expect(board.layers).toEqual(["top", "bottom"])
  expect(board.obstacles.some((shape) => shape.pourExclusion)).toBe(false)
})
