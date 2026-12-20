import { expect, test } from "bun:test"
import type { PrimitiveComponent } from "lib/components"
import { constructAssetUrl } from "lib/utils/constructAssetUrl"
import { getAxisAlignedRectFromPolygon } from "lib/utils/obstacles/getAxisAlignedRectFromPolygon"
import { range } from "lib/utils/range"
import { getPhaseTimingsFromRenderEvents } from "lib/utils/render-events/getPhaseTimingsFromRenderEvents"
import { svgPathToPoints } from "lib/utils/schematic/svgPathToPoints"
import { isMatchingSelector } from "lib/utils/selector-matching/is-matching-selector"

test("svgPathToPoints reflects previous control points for S and T smooth bezier commands", () => {
  // Smooth quadratic wave: first arch peaks at y = +5 (at x = 5), reflected T arch must dip to y = -5 (at x = 15)
  const [quadPoints] = svgPathToPoints("M 0 0 Q 5 10 10 0 T 20 0", 2)
  expect(quadPoints).toBeDefined()
  const minQuadY = Math.min(...quadPoints!.map((p) => p.y))
  expect(minQuadY).toBeLessThan(-4)

  // Smooth cubic S-curve: C has second control point (10, 10), so S reflects cp1 to (10, -10)
  // Midpoint at t=0.5 of C(10,0; 10,-10; 20,-10; 20,0) has y = 3/8*(-10) + 3/8*(-10) = -7.5
  const [cubicPoints] = svgPathToPoints(
    "M 0 0 C 0 10 10 10 10 0 S 20 -10 20 0",
    2,
  )
  expect(cubicPoints).toBeDefined()
  const minCubicY = Math.min(...cubicPoints!.map((p) => p.y))
  expect(minCubicY).toBeLessThan(-6.5)
})

test("isMatchingSelector evaluates compound .class/#id selectors and guards missing attribute props", () => {
  const fakeComp = {
    lowercaseComponentName: "resistor",
    props: {
      id: "id1",
      name: "R1",
      resistance: "10k",
    },
    isMatchingNameOrAlias: (name: string) => name === "R1",
  } as unknown as PrimitiveComponent

  expect(isMatchingSelector(fakeComp, ".R1[resistance='1k']")).toBe(false)
  expect(isMatchingSelector(fakeComp, ".R1[resistance='10k']")).toBe(true)
  expect(isMatchingSelector(fakeComp, "#id1[resistance='1k']")).toBe(false)
  expect(isMatchingSelector(fakeComp, "#id1[resistance='10k']")).toBe(true)
  expect(() =>
    isMatchingSelector(fakeComp, "resistor[footprint='0603']"),
  ).not.toThrow()
  expect(isMatchingSelector(fakeComp, "resistor[footprint='0603']")).toBe(false)
})

test("constructAssetUrl checks path-segment boundaries and preserves baseUrl query strings", () => {
  expect(
    constructAssetUrl(
      "/api/files/static-v2/asset.glb",
      "http://localhost:3020/api/files/static",
    ),
  ).toBe("http://localhost:3020/api/files/static/api/files/static-v2/asset.glb")

  expect(
    constructAssetUrl(
      "/api/files/static/asset.glb",
      "http://localhost:3020/api/files/static",
    ),
  ).toBe("http://localhost:3020/api/files/static/asset.glb")

  expect(
    constructAssetUrl(
      "/asset.glb",
      "http://localhost:3020/api/files?token=abc",
    ),
  ).toBe("http://localhost:3020/api/files/asset.glb?token=abc")
})

test("range supports descending steps and returns [] instead of looping on invalid steps", () => {
  expect(range(5, 0, -1)).toEqual([5, 4, 3, 2, 1])
  expect(range(0, 5, 0)).toEqual([])
  expect(range(0, 5, -1)).toEqual([])
  expect(range(Number.NaN, 5, 1)).toEqual([])
})

test("getAxisAlignedRectFromPolygon rejects collinear degenerate lines and bowtie polygons", () => {
  // Degenerate 1D horizontal line with 4 distinct points
  expect(
    getAxisAlignedRectFromPolygon([
      { x: 0, y: 0 },
      { x: 3, y: 0 },
      { x: 7, y: 0 },
      { x: 10, y: 0 },
    ]),
  ).toBeNull()

  // Self-intersecting bowtie using the 4 corners of a rectangle
  expect(
    getAxisAlignedRectFromPolygon([
      { x: 0, y: 0 },
      { x: 10, y: 10 },
      { x: 10, y: 0 },
      { x: 0, y: 10 },
    ]),
  ).toBeNull()

  // Valid axis-aligned rectangle still accepted
  expect(
    getAxisAlignedRectFromPolygon([
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 4 },
      { x: 0, y: 4 },
    ]),
  ).toEqual({
    center: { x: 5, y: 2 },
    width: 10,
    height: 4,
  })
})

test("getPhaseTimingsFromRenderEvents does not double-count duplicate end events", () => {
  const timings = getPhaseTimingsFromRenderEvents([
    {
      type: "renderable:renderLifecycle:PcbPortRender:start",
      renderId: "r1",
      createdAt: 100,
    },
    {
      type: "renderable:renderLifecycle:PcbPortRender:end",
      renderId: "r1",
      createdAt: 150,
    },
    {
      type: "renderable:renderLifecycle:PcbPortRender:end",
      renderId: "r1",
      createdAt: 200,
    },
  ])
  expect(timings.PcbPortRender).toBe(50)
})
