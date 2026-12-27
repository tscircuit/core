import { expect, test } from "bun:test"
import type { PcbTrace } from "circuit-json"
import { mergeRoutes } from "lib/utils/autorouting/mergeRoutes"

test("mergeRoutes inserts a via when layer changes on the last point", () => {
  const firstRoute: PcbTrace["route"] = [
    { route_type: "wire", x: 0, y: 0, width: 0.15, layer: "top" },
    { route_type: "wire", x: 5, y: 0, width: 0.15, layer: "top" },
  ]
  const secondRoute: PcbTrace["route"] = [
    { route_type: "wire", x: 5, y: 0, width: 0.15, layer: "bottom" },
  ]

  const mergedRoute = mergeRoutes([firstRoute, secondRoute])

  expect(mergedRoute).toEqual([
    { route_type: "wire", x: 0, y: 0, width: 0.15, layer: "top" },
    { route_type: "wire", x: 5, y: 0, width: 0.15, layer: "top" },
    {
      route_type: "via",
      x: 5,
      y: 0,
      from_layer: "top",
      to_layer: "bottom",
    },
    { route_type: "wire", x: 5, y: 0, width: 0.15, layer: "bottom" },
  ])
})

test("mergeRoutes does not insert a via when all points are on the same layer", () => {
  const firstRoute: PcbTrace["route"] = [
    { route_type: "wire", x: 0, y: 0, width: 0.15, layer: "top" },
    { route_type: "wire", x: 5, y: 0, width: 0.15, layer: "top" },
  ]
  const secondRoute: PcbTrace["route"] = [
    { route_type: "wire", x: 5, y: 0, width: 0.15, layer: "top" },
    { route_type: "wire", x: 10, y: 0, width: 0.15, layer: "top" },
  ]

  const mergedRoute = mergeRoutes([firstRoute, secondRoute])

  expect(mergedRoute).toEqual([
    { route_type: "wire", x: 0, y: 0, width: 0.15, layer: "top" },
    { route_type: "wire", x: 5, y: 0, width: 0.15, layer: "top" },
    { route_type: "wire", x: 5, y: 0, width: 0.15, layer: "top" },
    { route_type: "wire", x: 10, y: 0, width: 0.15, layer: "top" },
  ])
})

test("mergeRoutes inserts a via when layer changes in the middle", () => {
  const firstRoute: PcbTrace["route"] = [
    { route_type: "wire", x: 0, y: 0, width: 0.15, layer: "top" },
    { route_type: "wire", x: 5, y: 0, width: 0.15, layer: "top" },
  ]
  const secondRoute: PcbTrace["route"] = [
    { route_type: "wire", x: 5, y: 0, width: 0.15, layer: "bottom" },
    { route_type: "wire", x: 10, y: 0, width: 0.15, layer: "bottom" },
  ]

  const mergedRoute = mergeRoutes([firstRoute, secondRoute])

  expect(mergedRoute).toEqual([
    { route_type: "wire", x: 0, y: 0, width: 0.15, layer: "top" },
    { route_type: "wire", x: 5, y: 0, width: 0.15, layer: "top" },
    {
      route_type: "via",
      x: 5,
      y: 0,
      from_layer: "top",
      to_layer: "bottom",
    },
    { route_type: "wire", x: 5, y: 0, width: 0.15, layer: "bottom" },
    { route_type: "wire", x: 10, y: 0, width: 0.15, layer: "bottom" },
  ])
})
