import { expect, test } from "bun:test"
import { BgaEscapeRoutingSolver } from "lib"
import { twoPadEscape } from "./fixtures/two-pad-escape"

test("reaches a legal via beyond three pitches when copper blocks nearby drills", () => {
  const input = structuredClone(twoPadEscape)
  input.board.bounds = { minX: -6, maxX: 6, minY: -6, maxY: 6 }
  input.board.obstacles.push({
    type: "rect",
    center: { x: 0, y: 0 },
    width: 7,
    height: 7,
    layers: ["inner1"],
    connectedTo: ["DATA"],
  })
  const original = structuredClone(input)
  const solver = new BgaEscapeRoutingSolver(input)
  solver.solve()
  expect(solver.solved).toBe(true)
  const [trace] = solver.getOutput()
  expect(trace).toBeDefined()
  const vias = trace!.route.filter((point) => point.route_type === "via")
  expect(vias).toHaveLength(2)
  for (const via of vias)
    expect(Math.abs(via.x) - 3.5).toBeGreaterThanOrEqual(
      input.board.via.padDiameter / 2 + input.board.viaToPadClearance,
    )
  expect(input).toEqual(original)
})
