import { expect, test } from "bun:test"
import { assignRoutingLayers } from "lib/utils/autorouting/shared-plane-routing/assign-routing-layers"
import type { RequestGroup } from "lib/utils/autorouting/shared-plane-routing/terminals"

test("requests for the same net share only layers allowed by every bus", () => {
  const group: RequestGroup = {
    key: "data",
    pins: [],
    width: 0.1,
    requests: ["branch1", "branch2"].map((name, stage) => ({
      stage,
      connection: { name, pointsToConnect: [] },
    })),
  }
  assignRoutingLayers({
    groups: [group],
    layers: ["top", "inner2", "bottom"],
    input: {
      connections: [],
      layerCount: 4,
      minTraceWidth: 0.1,
      bounds: { minX: 0, maxX: 5, minY: 0, maxY: 5 },
      obstacles: [],
      buses: [
        {
          busId: "a",
          connectionNames: ["branch1"],
          allowedLayers: ["top", "inner1", "inner2"],
        },
        {
          busId: "b",
          connectionNames: ["branch2"],
          allowedLayers: ["bottom", "inner1", "inner2"],
        },
      ],
    },
  })
  expect(group.allowedLayers).toEqual(["inner2"])
})
