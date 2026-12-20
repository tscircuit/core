import { describe, expect, test } from "bun:test"
import { getSavedTraceViaContactWidths } from "lib/utils/autorouting/resolve-saved-trace-route-widths"
import { withRoutedPathTerminals } from "lib/utils/autorouting/with-routed-path-terminals"
import {
  filterPinLabels,
  getPinLabelRecommendation,
} from "lib/utils/filterPinLabels"
import {
  getAutoroutedViaLayers,
  getViaBoardLayers,
  getViaSpanLayers,
} from "lib/utils/getViaSpanLayers"

describe("filterPinLabels and getPinLabelRecommendation guards", () => {
  test("rejects non-string pin labels instead of coercing undefined/null to valid identifiers", () => {
    const { validPinLabels, invalidPinLabelsMessages } = filterPinLabels({
      pin1: [undefined as any, null as any, "VCC"],
      pin2: undefined as any,
    })

    expect(validPinLabels).toEqual({ pin1: ["VCC"] })
    expect(invalidPinLabelsMessages).toHaveLength(3)
    expect(getPinLabelRecommendation(undefined as any)).toBeUndefined()
    expect(getPinLabelRecommendation(" 3.3V ")).toBe("V3_3")
  })
})

describe("withRoutedPathTerminals prototype safety", () => {
  test("handles connection names that match Object.prototype keys without throwing", () => {
    const phaseInput: any = {
      layerCount: 2,
      minTraceWidth: 0.15,
      bounds: { minX: 0, maxX: 10, minY: 0, maxY: 10 },
      obstacles: [],
      connections: [
        {
          name: "toString",
          pointsToConnect: [
            { x: 0, y: 0, layer: "top", pointId: "p1" },
            { x: 10, y: 0, layer: "top", pointId: "p3" },
          ],
        },
        {
          name: "net_main",
          pointsToConnect: [{ x: 0, y: 0, layer: "top", pointId: "a1" }],
        },
      ],
      traces: [
        {
          type: "pcb_trace",
          pcb_trace_id: "t1",
          connection_name: "path_1",
          route: [
            { route_type: "wire", x: 0, y: 0, width: 0.15, layer: "top" },
            { route_type: "wire", x: 5, y: 0, width: 0.15, layer: "top" },
          ],
        },
      ],
    }

    const declaredConnections: any[] = [
      ...phaseInput.connections,
      {
        name: "path_1",
        netConnectionName: "net_main",
        pointsToConnect: [
          { x: 0, y: 0, layer: "top", pointId: "a1" },
          { x: 5, y: 0, layer: "top", pointId: "a2" },
        ],
      },
    ]

    expect(() =>
      withRoutedPathTerminals(phaseInput, declaredConnections),
    ).not.toThrow()
    const result = withRoutedPathTerminals(phaseInput, declaredConnections)
    const mainNet = result.connections.find((c) => c.name === "net_main")
    expect(mainNet?.pointsToConnect.map((p) => p.pointId)).toEqual(["a1", "a2"])
  })
})

describe("getViaSpanLayers guards", () => {
  test("guards non-finite layerCount and 1-layer stacks cleanly", () => {
    expect(
      getViaSpanLayers({
        fromLayer: "top",
        toLayer: "bottom",
        layerCount: Number.POSITIVE_INFINITY,
      }),
    ).toEqual(["top", "bottom"])

    expect(getViaBoardLayers(Number.NaN)).toEqual(["top"])

    expect(
      getViaSpanLayers({
        fromLayer: "top",
        toLayer: "bottom",
        layerCount: 1,
      }),
    ).toEqual(["top", "bottom"])

    expect(
      getAutoroutedViaLayers({
        fromLayer: "top",
        toLayer: "bottom",
        layerCount: 2,
        allowBlindAndBuriedVias: true,
        physicalLayers: ["inner1"],
      }),
    ).toEqual(["top", "bottom"])
  })
})

describe("getSavedTraceViaContactWidths guards", () => {
  test("clamps out-of-bounds viaIndex without throwing", () => {
    const route: any[] = [
      { route_type: "wire", x: 0, y: 0, width: 0.25, layer: "top" },
      { route_type: "wire", x: 5, y: 0, width: 0.35, layer: "top" },
    ]

    expect(getSavedTraceViaContactWidths(route, 99, 0.15)).toEqual({
      fromWidth: 0.35,
      toWidth: 0.35,
    })
    expect(getSavedTraceViaContactWidths(route, -10, 0.15)).toEqual({
      fromWidth: 0.25,
      toWidth: 0.25,
    })
  })
})
