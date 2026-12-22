import { expect, test } from "bun:test"
import { coversBoardOutline } from "lib/utils/autorouting/getUnbrokenCopperPourObstacles"
import type { Obstacle } from "lib/utils/obstacles/types"

test("a partial inner pour cannot provide plane access across the board", () => {
  const outline = [
    { x: 0, y: 0 },
    { x: 8, y: 0 },
    { x: 8, y: 1 },
    { x: 0, y: 1 },
  ]
  const lower: Obstacle = {
    type: "rect",
    isCopperPour: true,
    layers: ["inner1"],
    connectedTo: ["ground"],
    center: { x: 4, y: 0.25 },
    width: 8,
    height: 0.5,
  }
  const upper = { ...lower, center: { x: 4, y: 0.75 } }
  const partial = { ...upper, width: 6 }
  expect(coversBoardOutline({ outline, pours: [upper, lower] })).toBe(true)
  expect(coversBoardOutline({ outline, pours: [lower] })).toBe(false)
  expect(coversBoardOutline({ outline, pours: [lower, partial] })).toBe(false)
})
