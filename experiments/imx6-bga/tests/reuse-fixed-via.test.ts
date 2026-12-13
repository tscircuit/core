import { expect, test } from "bun:test"
import { BgaRoutingCopper } from "lib/bga-escape-routing/BgaRoutingCopper"
import { BgaRoutingGrid } from "lib/bga-escape-routing/BgaRoutingGrid"
import { twoPadEscape } from "./fixtures/two-pad-escape"

test("reuses an exact same-net barrel while preserving drill and foreign-copper clearance", () => {
  const input = structuredClone(twoPadEscape)
  input.board.obstacles[0]!.connectedTo.push("earlier_clock")
  input.board.fixedTraces.push({
    type: "pcb_trace",
    pcb_trace_id: "fixed_clock",
    connection_name: "earlier_clock",
    route: [
      { route_type: "wire", x: -0.8, y: 0, layer: "top", width: 0.127 },
      { route_type: "wire", x: 0, y: 0, layer: "top", width: 0.127 },
      { route_type: "via", x: 0, y: 0, from_layer: "top", to_layer: "bottom" },
    ],
  })
  const grid = new BgaRoutingGrid(input)
  const copper = new BgaRoutingCopper(grid, input.board)
  const site = grid.getCell({ x: 0, y: 0 }, 0)!
  expect(copper.canPlaceVia(site, 1)).toBe(true)
  expect(copper.canPlaceVia(site, 2)).toBe(false)
  expect(copper.canPlaceVia(grid.getCell({ x: 0.1, y: 0 }, 0)!, 1)).toBe(false)
  copper.markRoute(
    [
      { route_type: "wire", x: -0.2, y: 0.3, layer: "inner2", width: 0.127 },
      { route_type: "wire", x: 0.2, y: 0.3, layer: "inner2", width: 0.127 },
    ],
    2,
  )
  expect(copper.canPlaceVia(site, 1)).toBe(false)
  copper.markBoard()
  expect(copper.canPlaceVia(site, 1)).toBe(true)
  const via = input.board.fixedTraces.at(-1)!.route.at(-1)!
  if (via.route_type !== "via") throw Error("Expected a via")
  via.via_diameter = 0.2
  expect(new BgaRoutingCopper(grid, input.board).canPlaceVia(site, 1)).toBe(
    false,
  )
  via.via_diameter = input.board.via.padDiameter
  via.x = 0.01
  expect(new BgaRoutingCopper(grid, input.board).canPlaceVia(site, 1)).toBe(
    false,
  )
})
