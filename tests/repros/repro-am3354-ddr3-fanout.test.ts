import { expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { gunzipSync } from "node:zlib"
import { getSvgFromGraphicsObject } from "graphics-debug"
import { SOLVERS } from "lib/solvers"
import { FanoutAutorouter } from "lib/utils/autorouting/FanoutAutorouter"
import type {
  SimpleRouteBounds,
  SimpleRouteBus,
  SimpleRouteJson,
} from "lib/utils/autorouting/SimpleRouteJson"

test("AM3354 DDR3 fanout with two signal layers", async () => {
  // Captured input from tscircuit/fanout-solver#379.
  const {
    simpleRouteJson,
    solverOptions: { sharedBoundary, escapeLayers, buses },
  }: {
    simpleRouteJson: SimpleRouteJson
    solverOptions: {
      sharedBoundary: SimpleRouteBounds
      escapeLayers: string[]
      buses: SimpleRouteBus[]
    }
  } = JSON.parse(
    gunzipSync(
      readFileSync(
        new URL(
          "../fixtures/am3354-ddr3-two-signal-layers.json.gz",
          import.meta.url,
        ),
      ),
    ).toString("utf8"),
  )
  const solverInputs: ConstructorParameters<typeof SOLVERS.FanoutSolver>[] = []
  const autorouter = new FanoutAutorouter(
    { ...simpleRouteJson, buses },
    {
      mode: "fanout",
      fanoutBounds: sharedBoundary,
      fanoutRoutingLayers: escapeLayers,
      onSolverStarted: ({ solverConstructorArgs }) => {
        solverInputs.push(solverConstructorArgs)
      },
    },
  )
  expect(() => autorouter.solveSync()).toThrow("only 38 of 50 connections")

  // Replay Core's solver input to draw the best attempt, including partial routes.
  const [solverInput] = solverInputs
  if (!solverInput) throw new Error("Core did not start the fanout solver")
  const solver = new SOLVERS.FanoutSolver(...solverInput)
  solver.solve()
  const graphics = solver.visualize()
  const routedCount = Math.max(
    ...solver.attempts.map((attempt) => attempt.routedConnectionCount),
  )
  const { minX, maxX, minY, maxY } = sharedBoundary

  // A routed source is replaced by an endpoint on the breakout boundary.
  const unescapedPads = (graphics.points ?? []).filter(
    (point) => point.x > minX + 1e-6 && point.x < maxX,
  )
  expect(unescapedPads).toHaveLength(12)

  await expect(
    getSvgFromGraphicsObject(
      {
        circles: [
          ...(graphics.circles ?? []),
          ...unescapedPads.map((center) => ({
            center,
            radius: 0.22,
            fill: "#f59e0b",
          })),
        ],
        rects: [
          {
            center: { x: (minX + maxX) / 2, y: (minY + maxY) / 2 },
            width: maxX - minX,
            height: maxY - minY,
            fill: "none",
            stroke: "#64748b",
          },
          ...(graphics.rects ?? []),
        ],
        lines: graphics.lines?.filter((line) =>
          line.points.every((point) => point.x >= minX - 1e-6),
        ),
        texts: [
          {
            x: minX,
            y: maxY + 1.25,
            anchorSide: "center_left",
            fontSize: 0.68,
            text: `AM3354 DDR3 · ${routedCount}/${simpleRouteJson.connections.length} signals escaped`,
          },
          {
            x: minX,
            y: maxY + 0.45,
            anchorSide: "center_left",
            fontSize: 0.45,
            text: "Top: red · Bottom: purple · Unescaped pads: orange",
          },
        ],
      },
      {
        backgroundColor: "white",
        includeTextLabels: false,
        svgWidth: 720,
        svgHeight: 720,
      },
    ).replace(/<script>[\s\S]*?<\/script>/, ""),
  ).toMatchSvgSnapshot(import.meta.path)
})
