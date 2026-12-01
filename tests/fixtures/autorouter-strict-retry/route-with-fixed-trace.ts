import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"

/** One open connection beside a saved, fixed trace of another net. */
export const routeWithFixedTrace: SimpleRouteJson = {
  layerCount: 2,
  minTraceWidth: 0.2,
  obstacles: [],
  connections: [
    {
      name: "conn1",
      pointsToConnect: [
        { x: -2, y: -2, layer: "top" },
        { x: 2, y: -2, layer: "top" },
      ],
    },
  ],
  traces: [
    {
      type: "pcb_trace",
      pcb_trace_id: "saved_trace",
      connection_name: "saved_net",
      isFixed: true,
      route: [
        { route_type: "wire", x: -3, y: 3, width: 0.2, layer: "top" },
        { route_type: "wire", x: 3, y: 3, width: 0.2, layer: "top" },
      ],
    },
  ],
  bounds: { minX: -5, maxX: 5, minY: -5, maxY: 5 },
}
