import { expect, test } from "bun:test"
import { AutoroutingPipelineSolver } from "@tscircuit/capacity-autorouter"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"
import { withFixedTraces } from "lib/utils/autorouting/with-fixed-traces"

test("withFixedTraces normalizes zero-width diagonal fixed wire segments to positive minTraceWidth without mutating input", () => {
  const input: SimpleRouteJson = {
    layerCount: 2,
    minTraceWidth: 0.2,
    bounds: { minX: -5, maxX: 5, minY: -5, maxY: 5 },
    obstacles: [],
    connections: [],
    traces: [
      {
        type: "pcb_trace",
        pcb_trace_id: "fixed_diag_zero",
        connection_name: "net_fixed",
        route: [
          { route_type: "wire", x: 0, y: 0, width: 0, layer: "top" },
          { route_type: "wire", x: 2, y: 2, width: 0, layer: "top" },
        ],
      },
      {
        type: "pcb_trace",
        pcb_trace_id: "editable_diag_zero",
        connection_name: "net_editable",
        route: [
          { route_type: "wire", x: -2, y: -2, width: 0, layer: "top" },
          { route_type: "wire", x: 0, y: 0, width: 0, layer: "top" },
        ],
      },
    ],
  }
  const snapshotBefore = structuredClone(input)

  const output = withFixedTraces(input, new Set(["fixed_diag_zero"]))

  expect(input).toEqual(snapshotBefore)
  expect(output.obstacles).toBe(input.obstacles)
  expect(output.traces).toHaveLength(2)
  expect(output.traces![0]).toEqual({
    ...input.traces![0]!,
    isFixed: true,
    route: [
      { route_type: "wire", x: 0, y: 0, width: 0.2, layer: "top" },
      { route_type: "wire", x: 2, y: 2, width: 0.2, layer: "top" },
    ],
  })
  expect(output.traces![1]).toBe(input.traces![1])
})

test("withFixedTraces falls back to default 0.1mm trace width for zero, negative, NaN, Infinite, and missing widths when minTraceWidth is non-positive or non-finite", () => {
  for (const invalidMinTraceWidth of [0, -0.1, Number.NaN]) {
    const input: SimpleRouteJson = {
      layerCount: 2,
      minTraceWidth: invalidMinTraceWidth,
      bounds: { minX: -10, maxX: 10, minY: -10, maxY: 10 },
      obstacles: [],
      connections: [],
      traces: [
        {
          type: "pcb_trace",
          pcb_trace_id: "fixed_invalid_widths",
          connection_name: "net_1",
          route: [
            { route_type: "wire", x: 0, y: 0, width: 0, layer: "top" },
            { route_type: "wire", x: 2, y: 2, width: -0.25, layer: "top" },
            { route_type: "wire", x: 4, y: 0, width: Number.NaN, layer: "top" },
            {
              route_type: "wire",
              x: 6,
              y: 2,
              width: Number.POSITIVE_INFINITY,
              layer: "top",
            },
            {
              route_type: "wire",
              x: 8,
              y: 0,
              width: undefined as unknown as number,
              layer: "top",
            },
            {
              route_type: "through_obstacle",
              start: { x: 8, y: 0 },
              end: { x: 8, y: 0 },
              from_layer: "top",
              to_layer: "bottom",
              width: 0,
            },
            { route_type: "wire", x: 8, y: 0, width: 0.3, layer: "bottom" },
          ],
        },
      ],
    }

    const output = withFixedTraces(input, new Set(["fixed_invalid_widths"]))
    const fixedRoute = output.traces![0]!.route

    expect(output.traces![0]!.isFixed).toBe(true)
    for (let i = 0; i < 5; i++) {
      const pt = fixedRoute[i]!
      expect(pt.route_type).toBe("wire")
      if (pt.route_type === "wire") {
        expect(pt.width).toBe(0.1)
      }
    }
    const throughPt = fixedRoute[5]!
    expect(throughPt.route_type).toBe("through_obstacle")
    if (throughPt.route_type === "through_obstacle") {
      expect(throughPt.width).toBe(0.1)
    }
    const validPt = fixedRoute[6]!
    expect(validPt.route_type).toBe("wire")
    if (validPt.route_type === "wire") {
      expect(validPt.width).toBe(0.3)
    }
  }
})

test("downstream AutoroutingPipelineSolver routes around zero-width diagonal fixed traces normalized by withFixedTraces", () => {
  const input: SimpleRouteJson = {
    layerCount: 2,
    minTraceWidth: 0,
    bounds: { minX: -10, maxX: 10, minY: -10, maxY: 10 },
    obstacles: [
      {
        type: "rect",
        layers: ["top"],
        center: { x: -4, y: -4 },
        width: 1,
        height: 1,
        connectedTo: ["net_active", "p1"],
      },
      {
        type: "rect",
        layers: ["top"],
        center: { x: 4, y: -4 },
        width: 1,
        height: 1,
        connectedTo: ["net_active", "p2"],
      },
    ],
    connections: [
      {
        name: "net_active",
        pointsToConnect: [
          { x: -4, y: -4, layer: "top", pointId: "p1" },
          { x: 4, y: -4, layer: "top", pointId: "p2" },
        ],
      },
    ],
    traces: [
      {
        type: "pcb_trace",
        pcb_trace_id: "fixed_zero_width_diagonal",
        connection_name: "net_fixed",
        route: [
          { route_type: "wire", x: -2, y: 1, width: 0, layer: "top" },
          { route_type: "wire", x: 2, y: 5, width: 0, layer: "top" },
        ],
      },
    ],
  }

  const fixedSrj = withFixedTraces(
    input,
    new Set(["fixed_zero_width_diagonal"]),
  )
  const solver = new AutoroutingPipelineSolver({
    ...fixedSrj,
    minTraceWidth: 0.15,
  } as ConstructorParameters<typeof AutoroutingPipelineSolver>[0])
  solver.solve()

  expect(solver.failed).toBe(false)
  expect(solver.solved).toBe(true)
  const outputTraces = solver.getOutputSimpleRouteJson().traces ?? []
  expect(outputTraces.length).toBeGreaterThanOrEqual(2)
})
