import { expect, test } from "bun:test"
import { supportsSharedPlane } from "lib/utils/autorouting/shared-plane-routing/supports-shared-plane"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"

test("each reference plane must cover the outline independently", () => {
  const input: SimpleRouteJson = {
    layerCount: 6,
    minTraceWidth: 0.1,
    minViaHoleDiameter: 0.2,
    minViaPadDiameter: 0.4,
    minTraceToPadEdgeClearance: 0.1,
    minTraceToHoleEdgeClearance: 0.2,
    minBoardEdgeClearance: 0.2,
    bounds: { minX: 0, maxX: 8, minY: 0, maxY: 0.5 },
    outline: [
      { x: 0, y: 0 },
      { x: 8, y: 0 },
      { x: 8, y: 0.5 },
      { x: 0, y: 0.5 },
    ],
    connections: [],
    differentialPairs: [{ connectionNames: ["p", "n"], lengthTolerance: 0.1 }],
    buses: [
      {
        busId: "returns",
        connectionNames: ["ground"],
        termination: { type: "plane", layer: "inner1" },
      },
      {
        busId: "data",
        connectionNames: ["p", "n"],
        allowedLayers: ["top", "inner2", "bottom"],
        maxLengthSkew: 0.2,
      },
    ],
    obstacles: ["inner1", "inner4"].map((layer) => ({
      type: "rect",
      isCopperPour: true,
      connectedTo: ["ground"],
      layers: [layer],
      center: { x: 4, y: 0.25 },
      width: 8,
      height: 0.5,
    })),
  }
  expect(supportsSharedPlane(input)).toBe(true)
  input.obstacles[1].width = 7
  expect(supportsSharedPlane(input)).toBe(false)
})
