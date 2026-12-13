import { expect, test } from "bun:test"
import { PreloadedTraceGraphSolver } from "lib/autorouter-pipelines/AutoroutingPipeline9_PreloadedTraceGraph/PreloadedTraceGraphSolver"
import type { SharedEdgeSegment } from "lib/solvers/AvailableSegmentPointSolver/AvailableSegmentPointSolver"
import type { SimpleRouteJson } from "lib/types"

test("restores clear border crossings after ordinary ports were removed", (): void => {
  const srj: SimpleRouteJson = {
    bounds: { minX: -2, maxX: 2, minY: -2, maxY: 3 },
    layerCount: 2,
    minTraceWidth: 0.1,
    minTraceToPadEdgeClearance: 0.1,
    obstacles: [],
    connections: [],
    traces: [
      {
        type: "pcb_trace",
        pcb_trace_id: "saved",
        connection_name: "saved",
        isFixed: true,
        route: [
          { route_type: "wire", x: 0.1, y: 0, layer: "top", width: 0.1 },
          { route_type: "wire", x: 0.1, y: 0.6, layer: "top", width: 0.1 },
        ],
      },
    ],
  }
  const clear: SharedEdgeSegment = {
    edgeId: "clear",
    nodeIds: ["left", "right"],
    start: { x: 0, y: 0 },
    end: { x: 0, y: 2 },
    availableZ: [0, 1],
    portPoints: [],
  }
  const blocked: SharedEdgeSegment = {
    ...clear,
    edgeId: "blocked",
    end: { x: 0, y: 0.5 },
    availableZ: [0],
    portPoints: [],
  }
  const corner: SharedEdgeSegment = {
    ...clear,
    edgeId: "corner",
    start: clear.end,
    portPoints: [],
  }
  const original = structuredClone(srj)
  const solver = new PreloadedTraceGraphSolver([clear, blocked, corner], srj)
  solver.solve()
  expect(solver.solved).toBeTrue()
  expect(clear.portPoints).toHaveLength(2)
  expect(clear.portPoints[0]).toMatchObject({
    edgeId: "clear",
    nodeIds: ["left", "right"],
    availableZ: [0],
    cramped: true,
    tinyHypergraphPortPenalty: 1_000,
  })
  expect(clear.portPoints[0]!.y).toBeGreaterThan(0.8)
  expect(clear.portPoints[1]).toMatchObject({ x: 0, y: 1, availableZ: [1] })
  expect(blocked.portPoints).toHaveLength(0)
  expect(corner.portPoints).toHaveLength(0)
  expect(srj).toEqual(original)
})
