import { expect, test } from "bun:test"
import type {
  Obstacle,
  SimpleRouteJson,
} from "lib/utils/autorouting/SimpleRouteJson"
import { withViaInPadTerminals } from "lib/utils/autorouting/with-via-in-pad-terminals"

test("a pad drilled by an earlier phase stays a via land in later phases", (): void => {
  const drilledPad: Obstacle = {
    type: "rect",
    layers: ["top"],
    center: { x: 0, y: 0 },
    width: 0.4,
    height: 0.4,
    componentId: "U1",
    connectedTo: ["source_net_0", "pcb_port_ball"],
  }
  // This phase routes another net; the tap below was routed before it.
  const input: SimpleRouteJson = {
    layerCount: 4,
    minTraceWidth: 0.1,
    minViaDiameter: 0.35,
    minViaPadDiameter: 0.35,
    allowViaInPad: true,
    obstacles: [drilledPad],
    connections: [
      {
        name: "other",
        pointsToConnect: [
          { x: 5, y: 5, layer: "top" },
          { x: 8, y: 5, layer: "top" },
        ],
      },
    ],
    traces: [
      {
        type: "pcb_trace",
        pcb_trace_id: "tap",
        connection_name: "source_net_0",
        connectsTo: ["pcb_port_ball", "pcb_port_resistor"],
        route: [
          { route_type: "wire", x: 0, y: 0, width: 0.1, layer: "top" },
          {
            route_type: "via",
            x: 0,
            y: 0,
            from_layer: "top",
            to_layer: "bottom",
          },
          { route_type: "wire", x: 0, y: 0, width: 0.1, layer: "bottom" },
          { route_type: "wire", x: 2, y: 0, width: 0.1, layer: "bottom" },
          // A via away from any pad is not a land.
          {
            route_type: "via",
            x: 2,
            y: 0,
            from_layer: "bottom",
            to_layer: "inner1",
          },
          { route_type: "wire", x: 2, y: 0, width: 0.1, layer: "inner1" },
          { route_type: "wire", x: 3, y: 0, width: 0.1, layer: "inner1" },
        ],
      },
    ],
    bounds: { minX: -2, maxX: 10, minY: -2, maxY: 7 },
  }

  const { simpleRouteJson, viaInPadTerminals } = withViaInPadTerminals(input)
  expect(viaInPadTerminals).toEqual([
    {
      x: 0,
      y: 0,
      padLayer: "top",
      viaDiameter: 0.35,
      viaHoleDiameter: undefined,
    },
  ])
  const lands = simpleRouteJson.obstacles.filter(
    (obstacle) => obstacle.layers.length === 4,
  )
  expect(lands).toHaveLength(1)
  expect(lands[0]!.center).toEqual({ x: 0, y: 0 })
  expect(lands[0]!.connectedTo).toEqual(drilledPad.connectedTo)
})
