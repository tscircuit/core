import { expect, test } from "bun:test"
import type { SimplifiedPcbTrace } from "lib/utils/autorouting/SimpleRouteJson"
import { addViaInPadVias } from "lib/utils/autorouting/add-via-in-pad-vias"
import type { ViaInPadTerminal } from "lib/utils/autorouting/with-via-in-pad-terminals"

test("vias drilled into pads run in the direction the route travels", (): void => {
  const terminals: ViaInPadTerminal[] = [
    { x: 0, y: 0, padLayer: "top", viaDiameter: 0.35 },
    { x: 5, y: 0, padLayer: "top", viaDiameter: 0.35 },
  ]
  // The router entered both pads from the bottom layer.
  const routed: SimplifiedPcbTrace = {
    type: "pcb_trace",
    pcb_trace_id: "tap",
    connection_name: "tap",
    route: [
      { route_type: "wire", x: 0, y: 0, width: 0.1, layer: "bottom" },
      { route_type: "wire", x: 5, y: 0, width: 0.1, layer: "bottom" },
    ],
  }

  const [drilled] = addViaInPadVias([routed], terminals)
  expect(drilled!.route).toMatchObject([
    { route_type: "wire", layer: "top", x: 0 },
    { route_type: "via", from_layer: "top", to_layer: "bottom", x: 0 },
    { route_type: "wire", layer: "bottom", x: 0 },
    { route_type: "wire", layer: "bottom", x: 5 },
    { route_type: "via", from_layer: "bottom", to_layer: "top", x: 5 },
    { route_type: "wire", layer: "top", x: 5 },
  ])
})
