import { describe, expect, test } from "bun:test"
import type { PcbTrace } from "circuit-json"
import { mergeRoutes } from "lib/utils/autorouting/mergeRoutes"
import { getBoardCenterFromAnchor } from "lib/utils/boards/get-board-center-from-anchor"
import { extendAliases } from "lib/utils/extend-aliases"
import {
  getRotatedSymbolName,
  rotateDirection,
} from "lib/utils/schematic/getRotatedSymbolName"
import { normalizePinLabels } from "lib/utils/schematic/normalizePinLabels"

describe("getBoardCenterFromAnchor", () => {
  test("handles nine-point edge-center anchor alignments", () => {
    const base = {
      boardAnchorPosition: { x: 10, y: 20 },
      width: 40,
      height: 10,
    }

    expect(
      getBoardCenterFromAnchor({ ...base, boardAnchorAlignment: "top_center" }),
    ).toEqual({ x: 10, y: 15 })
    expect(
      getBoardCenterFromAnchor({
        ...base,
        boardAnchorAlignment: "bottom_center",
      }),
    ).toEqual({ x: 10, y: 25 })
    expect(
      getBoardCenterFromAnchor({
        ...base,
        boardAnchorAlignment: "center_left",
      }),
    ).toEqual({ x: 30, y: 20 })
    expect(
      getBoardCenterFromAnchor({
        ...base,
        boardAnchorAlignment: "center_right",
      }),
    ).toEqual({ x: -10, y: 20 })
  })
})

describe("normalizePinLabels", () => {
  test("assigns unique incrementing alt suffixes when three or more pins share a number", () => {
    expect(normalizePinLabels([["3"], ["3"], ["3"]])).toEqual([
      ["pin3"],
      ["pin4", "pin3_alt1"],
      ["pin5", "pin3_alt2"],
    ])
  })

  test("does not collide with Object.prototype keys when counting duplicate labels", () => {
    expect(normalizePinLabels([["toString"], ["constructor"]])).toEqual([
      ["pin1", "toString"],
      ["pin2", "constructor"],
    ])
  })
})

describe("mergeRoutes", () => {
  test("returns an empty route when given an empty routes array", () => {
    expect(mergeRoutes([])).toEqual([])
  })

  test("inserts a via when the layer changes at the final wire point", () => {
    const firstRoute: PcbTrace["route"] = [
      { route_type: "wire", x: 0, y: 0, width: 0.2, layer: "top" },
      { route_type: "wire", x: 5, y: 0, width: 0.2, layer: "top" },
    ]
    const secondRoute: PcbTrace["route"] = [
      { route_type: "wire", x: 5, y: 0, width: 0.2, layer: "bottom" },
    ]

    const merged = mergeRoutes([firstRoute, secondRoute])
    expect(merged).toEqual([
      { route_type: "wire", x: 0, y: 0, width: 0.2, layer: "top" },
      { route_type: "wire", x: 5, y: 0, width: 0.2, layer: "top" },
      {
        route_type: "via",
        x: 5,
        y: 0,
        from_layer: "top",
        to_layer: "bottom",
      },
      { route_type: "wire", x: 5, y: 0, width: 0.2, layer: "bottom" },
    ])
  })
})

describe("rotateDirection & getRotatedSymbolName", () => {
  test("keeps original direction/symbol name for non-finite rotation angles", () => {
    expect(rotateDirection("right", Number.NaN)).toBe("right")
    expect(rotateDirection("up", Number.POSITIVE_INFINITY)).toBe("up")
    expect(getRotatedSymbolName("resistor_right", Number.NaN)).toBe(
      "resistor_right",
    )
  })
})

describe("extendAliases", () => {
  test("ignores inherited Object.prototype properties on additionalAliases", () => {
    expect(extendAliases(["toString", "VCC"], { VCC: ["VDD"] })).toEqual([
      "toString",
      "VCC",
      "VDD",
    ])
  })
})
