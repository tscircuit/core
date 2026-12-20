import { describe, expect, test } from "bun:test"
import { expandSrjBoundsToIncludeConnectionPoints } from "lib/utils/autorouting/expand-srj-bounds-to-include-connection-points"
import { getObstaclesFromBounds } from "lib/utils/autorouting/getObstaclesFromBounds"
import { getClosest } from "lib/utils/getClosest"
import { generateApproximatingRects } from "lib/utils/obstacles/generateApproximatingRects"
import { simulationTimeToMilliseconds } from "lib/utils/simulation/simulation-time-to-milliseconds"

describe("simulationTimeToMilliseconds", () => {
  test("parses explicit time units, guards non-positive bitRate, and rejects malformed strings", () => {
    expect(simulationTimeToMilliseconds("10ms", 1e9)).toBeCloseTo(10, 12)
    expect(simulationTimeToMilliseconds("500ns", 1e9)).toBeCloseTo(0.0005, 12)
    expect(simulationTimeToMilliseconds("2us", 1e9)).toBeCloseTo(0.002, 12)
    expect(simulationTimeToMilliseconds("2UI", 1e9)).toBeCloseTo(0.000002, 12)
    expect(simulationTimeToMilliseconds("2UI", -1e9)).toBeNaN()
    expect(simulationTimeToMilliseconds("2UI", 0)).toBeNaN()
    expect(simulationTimeToMilliseconds("10foo", 1e9)).toBeNaN()
  })
})

describe("getClosest", () => {
  test("avoids intermediate squaring overflow on large finite coordinates", () => {
    const far = { x: -1e200, y: 0 }
    const near = { x: 0, y: 0 }
    expect(getClosest({ x: 1e200, y: 0 }, [far, near])).toBe(near)
  })
})

describe("generateApproximatingRects", () => {
  test("guards non-finite/non-positive dimensions and floors fractional numRects symmetrically", () => {
    expect(
      generateApproximatingRects(
        { center: { x: 0, y: 0 }, width: 10, height: 2, rotation: 0 },
        Number.NaN,
      ),
    ).toEqual([])
    expect(
      generateApproximatingRects(
        { center: { x: 0, y: 0 }, width: -4, height: 2, rotation: 0 },
        2,
      ),
    ).toEqual([])

    const rects = generateApproximatingRects(
      { center: { x: 5, y: 3 }, width: 10, height: 2, rotation: 90 },
      2.5,
    )
    expect(rects).toHaveLength(2)
    const meanX = rects.reduce((s, r) => s + r.center.x, 0) / rects.length
    const meanY = rects.reduce((s, r) => s + r.center.y, 0) / rects.length
    expect(meanX).toBeCloseTo(5, 10)
    expect(meanY).toBeCloseTo(3, 10)
  })
})

describe("getObstaclesFromBounds", () => {
  test("returns empty array for inverted bounds or non-finite/collapsing padding", () => {
    expect(
      getObstaclesFromBounds({ minX: 10, maxX: 0, minY: 0, maxY: 10 }),
    ).toEqual([])
    expect(
      getObstaclesFromBounds(
        { minX: 0, maxX: 10, minY: 0, maxY: 10 },
        { padding: Number.NaN },
      ),
    ).toEqual([])
    expect(
      getObstaclesFromBounds(
        { minX: 0, maxX: 4, minY: 0, maxY: 4 },
        { padding: -5 },
      ),
    ).toEqual([])
  })
})

describe("expandSrjBoundsToIncludeConnectionPoints", () => {
  test("ignores non-finite connection coordinates instead of poisoning bounds", () => {
    const result = expandSrjBoundsToIncludeConnectionPoints({
      bounds: { minX: 0, maxX: 10, minY: 0, maxY: 10 },
      connections: [
        {
          name: "c1",
          pointsToConnect: [
            { x: Number.NaN, y: 20, layer: "top" },
            { x: 15, y: -5, layer: "top" },
            { x: Number.POSITIVE_INFINITY, y: 0, layer: "top" },
          ],
        },
      ],
    })
    expect(result).toEqual({ minX: 0, maxX: 15, minY: -5, maxY: 10 })
  })
})
