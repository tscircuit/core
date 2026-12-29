import { expect, test } from "bun:test"
import type {
  SimpleRouteConnection,
  SimpleRouteJson,
} from "lib/utils/autorouting/SimpleRouteJson"
import { withRoutedPathTerminals } from "lib/utils/autorouting/with-routed-path-terminals"

test("a net regains both terminals of a trunk routed in an earlier phase", (): void => {
  const driver = { x: 0, y: 0, layer: "top", pointId: "driver" }
  const receiver = { x: 10, y: 0, layer: "top", pointId: "receiver" }
  const termination = { x: 10, y: 1, layer: "top", pointId: "termination" }
  const trunk: SimpleRouteConnection = {
    name: "trunk",
    netConnectionName: "net",
    pointsToConnect: [driver, receiver],
  }
  // The net kept only the driver end of the trunk when it was declared.
  const net: SimpleRouteConnection = {
    name: "net",
    pointsToConnect: [driver, termination],
  }
  const phaseInput: SimpleRouteJson = {
    layerCount: 2,
    minTraceWidth: 0.1,
    obstacles: [],
    bounds: { minX: -1, maxX: 11, minY: -1, maxY: 2 },
    connections: [net],
    traces: [
      {
        type: "pcb_trace",
        pcb_trace_id: "trunk_copper",
        connection_name: "trunk",
        route: [
          { route_type: "wire", x: 0, y: 0, width: 0.1, layer: "top" },
          { route_type: "wire", x: 10, y: 0, width: 0.1, layer: "top" },
        ],
      },
    ],
  }

  const expanded = withRoutedPathTerminals(phaseInput, [trunk, net])
  expect(
    expanded.connections[0]!.pointsToConnect.map((point) => point.pointId),
  ).toEqual(["driver", "termination", "receiver"])
  expect(expanded.traces![0]!.connectsTo).toEqual(["driver", "receiver"])

  // Copper that stops short of the receiver joins nothing.
  const unfinished: SimpleRouteJson = {
    ...phaseInput,
    traces: [
      {
        ...phaseInput.traces![0]!,
        route: [
          { route_type: "wire", x: 0, y: 0, width: 0.1, layer: "top" },
          { route_type: "wire", x: 5, y: 0, width: 0.1, layer: "top" },
        ],
      },
    ],
  }
  expect(withRoutedPathTerminals(unfinished, [trunk, net])).toBe(unfinished)

  // A trunk still requested in this phase is not existing copper.
  const samePhase: SimpleRouteJson = {
    ...phaseInput,
    connections: [net, trunk],
  }
  expect(withRoutedPathTerminals(samePhase, [trunk, net])).toBe(samePhase)
})
