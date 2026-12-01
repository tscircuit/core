import { expect, test } from "bun:test"
import type {
  Obstacle,
  SimpleRouteJson,
} from "lib/utils/autorouting/SimpleRouteJson"
import { getBusLanesEscapeReservations } from "lib/utils/autorouting/get-bus-lanes-escape-reservations"

const pitch = 0.8
const ballSize = { width: 0.4, height: 0.4 }

// The lane leaves the centre ball; its net also has a termination pad that a
// later phase connects.
const laneBall: Obstacle = {
  type: "rect",
  layers: ["top"],
  center: { x: 0, y: 0 },
  ...ballSize,
  componentId: "U1",
  circuitJsonMetadata: { pcb_port_id: "pcb_port_lane" },
  connectedTo: [
    "source_net_0",
    "pcb_port_lane",
    "pcb_port_far",
    "pcb_port_termination",
  ],
}
// A ball of another net over a capacitor pad of a third net.
const blockedBall: Obstacle = {
  type: "rect",
  layers: ["top"],
  center: { x: pitch, y: 0 },
  ...ballSize,
  componentId: "U1",
  connectedTo: ["source_net_1", "pcb_port_blocked", "pcb_port_blocked_load"],
}
// A ball of another net with nothing under it.
const freeBall: Obstacle = {
  type: "rect",
  layers: ["top"],
  center: { x: -pitch, y: 0 },
  ...ballSize,
  componentId: "U1",
  connectedTo: ["source_net_3", "pcb_port_free", "pcb_port_free_load"],
}
const unconnectedBalls: Obstacle[] = [-1, 0, 1].flatMap((column) =>
  [-1, 1].map((row) => ({
    type: "rect" as const,
    layers: ["top"],
    center: { x: column * pitch, y: row * pitch },
    ...ballSize,
    componentId: "U1",
    connectedTo: [],
  })),
)
const capacitorPad: Obstacle = {
  type: "rect",
  layers: ["bottom"],
  center: { x: pitch + 0.2, y: -0.3 },
  width: 0.7,
  height: 0.6,
  componentId: "C1",
  connectedTo: ["source_net_2", "pcb_port_capacitor"],
}
// The far ends of the three nets, outside the package.
const farLanePad: Obstacle = {
  type: "rect",
  layers: ["top"],
  center: { x: 8, y: 0 },
  ...ballSize,
  componentId: "U2",
  circuitJsonMetadata: { pcb_port_id: "pcb_port_far" },
  connectedTo: laneBall.connectedTo,
}
const terminationPad: Obstacle = {
  type: "rect",
  layers: ["top"],
  center: { x: 4, y: 2 },
  ...ballSize,
  componentId: "R1",
  connectedTo: laneBall.connectedTo,
}
const blockedLoadPad: Obstacle = {
  type: "rect",
  layers: ["top"],
  center: { x: 4, y: -2 },
  ...ballSize,
  componentId: "R2",
  connectedTo: blockedBall.connectedTo,
}
const freeLoadPad: Obstacle = {
  type: "rect",
  layers: ["top"],
  center: { x: 6, y: -2 },
  ...ballSize,
  componentId: "R3",
  connectedTo: freeBall.connectedTo,
}

const input: SimpleRouteJson = {
  layerCount: 4,
  minTraceWidth: 0.1,
  minViaDiameter: 0.35,
  minViaPadDiameter: 0.35,
  minViaHoleDiameter: 0.15,
  minTraceToPadEdgeClearance: 0.1,
  allowViaInPad: true,
  obstacles: [
    laneBall,
    blockedBall,
    freeBall,
    ...unconnectedBalls,
    capacitorPad,
    farLanePad,
    terminationPad,
    blockedLoadPad,
    freeLoadPad,
  ],
  connections: [
    {
      name: "lane",
      pointsToConnect: [
        { x: 0, y: 0, layer: "top", pcb_port_id: "pcb_port_lane" },
        { x: 8, y: 0, layer: "top", pcb_port_id: "pcb_port_far" },
      ],
    },
  ],
  bounds: { minX: -3, maxX: 9, minY: -3, maxY: 3 },
}

test("bus lanes keep an escape for a tapped lane terminal and for a pad that cannot be drilled", (): void => {
  const reservations = getBusLanesEscapeReservations(input)
  const otherLayers = ["inner1", "inner2", "bottom"]

  // The free ball keeps its own via spot, and the tap can drop through the
  // lane's own ball.
  expect(
    reservations
      .filter((reservation) => reservation.layers.length === 3)
      .map((reservation) => reservation.center),
  ).toEqual([freeBall.center, laneBall.center])
  expect(
    reservations
      .filter((reservation) => reservation.layers.length === 3)
      .map((reservation) => reservation.layers),
  ).toEqual([otherLayers, otherLayers])
  // The lane's own ports stay off its keepout, so the lane still finds its
  // ball by port id.
  expect(
    reservations
      .filter((reservation) => reservation.layers.length === 3)
      .map((reservation) => reservation.connectedTo),
  ).toEqual([freeBall.connectedTo, ["source_net_0", "pcb_port_termination"]])

  // A via in the blocked ball would hit the capacitor pad, so the ball gets
  // a through-via site between pads instead, clear of that pad.
  const sites = reservations.filter(
    (reservation) => reservation.layers.length === 4,
  )
  expect(sites.map((site) => site.connectedTo)).toEqual([
    blockedBall.connectedTo,
  ])
  const site = sites[0]!.center
  expect(
    Math.hypot(site.x - blockedBall.center.x, site.y - blockedBall.center.y),
  ).toBeCloseTo(Math.hypot(pitch / 2, pitch / 2), 6)
  expect(site.y).toBeGreaterThan(0)
})
