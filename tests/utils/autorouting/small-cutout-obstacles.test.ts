import { expect, test } from "bun:test"
import type { AnyCircuitElement } from "circuit-json"
import { fillCircleWithRects } from "lib/utils/obstacles/fillCircleWithRects"
import { fillPolygonWithRects } from "lib/utils/obstacles/fillPolygonWithRects"
import { getObstaclesFromCircuitJson } from "lib/utils/obstacles/getObstaclesFromCircuitJson"

test("small polygon and circular cutouts smaller than 0.6mm still emit routing obstacles", () => {
  const polygonSlotRects = fillPolygonWithRects(
    [
      { x: 0, y: 0 },
      { x: 2, y: 0 },
      { x: 2, y: 0.2 },
      { x: 0, y: 0.2 },
    ],
    { rectHeight: 0.6 },
  )
  expect(polygonSlotRects).toHaveLength(1)
  expect(polygonSlotRects[0].center).toEqual({ x: 1, y: 0.1 })
  expect(polygonSlotRects[0].width).toBeCloseTo(2, 6)
  expect(polygonSlotRects[0].height).toBeCloseTo(0.2, 6)

  const smallCircleRects = fillCircleWithRects(
    { center: { x: 3, y: -2 }, radius: 0.1 },
    { rectHeight: 0.6 },
  )
  expect(smallCircleRects).toHaveLength(1)
  expect(smallCircleRects[0].center).toEqual({ x: 3, y: -2 })
  expect(smallCircleRects[0].width).toBeCloseTo(0.2, 6)
  expect(smallCircleRects[0].height).toBeCloseTo(0.2, 6)

  const thinSlotObstacles = getObstaclesFromCircuitJson([
    {
      type: "pcb_board",
      pcb_board_id: "board_0",
      center: { x: 0, y: 0 },
      num_layers: 2,
      width: 20,
      height: 20,
      thickness: 1.6,
      material: "fr4",
    },
    {
      type: "pcb_cutout",
      pcb_cutout_id: "thin-slot",
      shape: "polygon",
      points: [
        { x: 0, y: 0 },
        { x: 2, y: 0 },
        { x: 2, y: 0.2 },
        { x: 0, y: 0.2 },
      ],
    },
  ] as AnyCircuitElement[])

  expect(thinSlotObstacles).toHaveLength(1)
  expect(thinSlotObstacles[0]).toMatchObject({
    type: "rect",
    layers: ["top", "bottom"],
    connectedTo: [],
    center: { x: 1, y: 0.1 },
  })
  expect(thinSlotObstacles[0].width).toBeCloseTo(2, 6)
  expect(thinSlotObstacles[0].height).toBeCloseTo(0.2, 6)

  const smallCircleObstacles = getObstaclesFromCircuitJson([
    {
      type: "pcb_cutout",
      pcb_cutout_id: "small-circle",
      shape: "circle",
      center: { x: 0, y: 0 },
      radius: 0.1,
    },
  ] as AnyCircuitElement[])

  expect(smallCircleObstacles).toHaveLength(1)
  expect(smallCircleObstacles[0]).toMatchObject({
    type: "rect",
    layers: ["top", "inner1", "inner2", "bottom"],
    connectedTo: [],
    center: { x: 0, y: 0 },
  })
  expect(smallCircleObstacles[0].width).toBeCloseTo(0.2, 6)
  expect(smallCircleObstacles[0].height).toBeCloseTo(0.2, 6)
})
