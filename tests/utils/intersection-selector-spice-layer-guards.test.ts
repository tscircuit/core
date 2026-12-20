import { describe, expect, test } from "bun:test"
import { findPossibleTraceLayerCombinations } from "lib/utils/autorouting/findPossibleTraceLayerCombinations"
import { isMatchingPathSelector } from "lib/utils/selector-matching/is-matching-path-selector"
import { getTransientVoltageGraphNamesFromSpiceNetlist } from "lib/utils/simulation/get-transient-voltage-graph-names-from-spice-netlist"
import { computeLineCircleIntersection } from "lib/utils/trace-clipping/computeLineCircleIntersection"
import { computeLineRectIntersection } from "lib/utils/trace-clipping/computeLineRectIntersection"

describe("trace-clipping intersection guards", () => {
  test("computeLineCircleIntersection returns null for negative/non-finite radius or zero-length segment", () => {
    expect(
      computeLineCircleIntersection({
        lineStart: { x: -10, y: 0 },
        lineEnd: { x: 10, y: 0 },
        circleCenter: { x: 0, y: 0 },
        circleRadius: -5,
      }),
    ).toBeNull()

    expect(
      computeLineCircleIntersection({
        lineStart: { x: -10, y: 0 },
        lineEnd: { x: 10, y: 0 },
        circleCenter: { x: 0, y: 0 },
        circleRadius: Number.NaN,
      }),
    ).toBeNull()

    expect(
      computeLineCircleIntersection({
        lineStart: { x: 5, y: 0 },
        lineEnd: { x: 5, y: 0 },
        circleCenter: { x: 0, y: 0 },
        circleRadius: 5,
      }),
    ).toBeNull()
  })

  test("computeLineRectIntersection returns null for negative/non-finite rect dimensions", () => {
    expect(
      computeLineRectIntersection({
        lineStart: { x: -10, y: 0 },
        lineEnd: { x: 10, y: 0 },
        rectCenter: { x: 0, y: 0 },
        rectWidth: -10,
        rectHeight: 10,
      }),
    ).toBeNull()

    expect(
      computeLineRectIntersection({
        lineStart: { x: 0, y: -10 },
        lineEnd: { x: 0, y: 10 },
        rectCenter: { x: 0, y: 0 },
        rectWidth: 10,
        rectHeight: -10,
      }),
    ).toBeNull()

    expect(
      computeLineRectIntersection({
        lineStart: { x: -10, y: 0 },
        lineEnd: { x: 10, y: 0 },
        rectCenter: { x: 0, y: 0 },
        rectWidth: Number.POSITIVE_INFINITY,
        rectHeight: 10,
      }),
    ).toBeNull()
  })
})

describe("isMatchingPathSelector child combinator parsing", () => {
  const board: any = {
    lowercaseComponentName: "board",
    props: { id: "main" },
    parent: null,
    isMatchingNameOrAlias: (name: string) => name === "main_board",
  }
  const resistor: any = {
    lowercaseComponentName: "resistor",
    props: { id: "r1" },
    parent: board,
    isMatchingNameOrAlias: (name: string) => name === "R1",
  }

  test("handles child combinators with or without surrounding whitespace and rejects empty segments", () => {
    expect(isMatchingPathSelector(resistor, "board > resistor")).toBe(true)
    expect(isMatchingPathSelector(resistor, "board>resistor")).toBe(true)
    expect(isMatchingPathSelector(resistor, "board >resistor")).toBe(true)
    expect(isMatchingPathSelector(resistor, "board >\tresistor")).toBe(true)
    expect(isMatchingPathSelector(resistor, "")).toBe(false)
    expect(isMatchingPathSelector(resistor, "> resistor")).toBe(false)
    expect(isMatchingPathSelector(resistor, "board >")).toBe(false)
    expect(isMatchingPathSelector(resistor, "board > > resistor")).toBe(false)
  })
})

describe("getTransientVoltageGraphNamesFromSpiceNetlist", () => {
  test("handles indented lines, case-insensitive v(), differential whitespace, and avoids false prefix matches", () => {
    const names = getTransientVoltageGraphNamesFromSpiceNetlist({
      printStatements: [
        "  .print tran v(out) V(in, gnd) OV(ignored) INV(bad)",
        ".PRINT TRAN V(n1,  n2)",
      ],
    } as any)

    expect(names).toEqual(["out", "in-gnd", "n1-n2"])
  })
})

describe("findPossibleTraceLayerCombinations edge cases", () => {
  test("handles empty hints, single hint, and omitted starting layers without throwing", () => {
    expect(findPossibleTraceLayerCombinations([])).toEqual([])
    expect(
      findPossibleTraceLayerCombinations([{ layers: ["top", "bottom"] }]),
    ).toEqual([{ layer_path: ["top"] }, { layer_path: ["bottom"] }])
    expect(
      findPossibleTraceLayerCombinations([{}, { layers: ["top"] }], {
        layerSelectionPreference: ["top", "bottom"],
      }),
    ).toEqual([{ layer_path: ["top", "top"] }])
  })
})
