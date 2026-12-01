import { getCopperLayerNames } from "@tscircuit/fanout-solver"
import { pointToSegmentDistance } from "@tscircuit/math-utils"
import { canPadHoldVia } from "./can-pad-hold-via"
import { getObstacleNetId } from "./get-obstacle-net-id"
import { getSrjConnectivityMap } from "./get-srj-connectivity-map"
import { getViaInPadRules } from "./get-via-in-pad-rules"
import { isSamePosition } from "./is-same-position"
import type {
  Obstacle,
  SimpleRouteJson,
  SimplifiedPcbTrace,
} from "./SimpleRouteJson"
import { VIA_IN_PAD_TOLERANCE_MM } from "./via-in-pad-tolerance-mm"

/** A pad terminal that may be entered from any copper layer through a via
 * drilled into the pad. Board-world millimetres, +X right, +Y up. */
export interface ViaInPadTerminal {
  x: number
  y: number
  padLayer: string
  viaDiameter: number
  viaHoleDiameter?: number
}

type BoardPoint = { x: number; y: number }

/** True when routed copper comes closer to `point` than a via land there may. */
function isTraceWithinViaReach({
  trace,
  point,
  viaReach,
  viaDiameter,
}: {
  trace: SimplifiedPcbTrace
  point: BoardPoint
  /** Via land radius plus the via-to-pad clearance. */
  viaReach: number
  /** Land diameter of a routed via that does not report its own. */
  viaDiameter: number
}): boolean {
  return trace.route.some((routePoint, index) => {
    if (routePoint.route_type === "via") {
      return (
        Math.hypot(routePoint.x - point.x, routePoint.y - point.y) <
        viaReach +
          (routePoint.via_diameter ?? viaDiameter) / 2 -
          VIA_IN_PAD_TOLERANCE_MM
      )
    }
    const previous = trace.route[index - 1]
    return (
      routePoint.route_type === "wire" &&
      previous?.route_type === "wire" &&
      previous.layer === routePoint.layer &&
      pointToSegmentDistance(point, previous, routePoint) <
        viaReach +
          Math.max(previous.width, routePoint.width) / 2 -
          VIA_IN_PAD_TOLERANCE_MM
    )
  })
}

/** Round same-net copper on every layer where a via is drilled into a pad. */
function getViaLandObstacle({
  center,
  viaDiameter,
  pad,
  copperLayers,
}: {
  center: BoardPoint
  viaDiameter: number
  pad: Obstacle
  copperLayers: string[]
}): Obstacle {
  return {
    type: "rect",
    shape: "circle",
    layers: [...copperLayers],
    // Exactly the terminal's coordinates: the router matches a spanning
    // obstacle to its terminal by identical centre.
    center: { x: center.x, y: center.y },
    width: viaDiameter,
    height: viaDiameter,
    connectedTo: [...pad.connectedTo],
  }
}

/**
 * When the board allows via-in-pad, a pad that can hold a via becomes a
 * terminal on every copper layer: the router sees the via land as same-net
 * copper centred on the pad, exactly as it sees a plated hole. A pad is only
 * offered when a through via at its centre clears all other-net copper on
 * every layer, so accepting the offer can never create a short.
 *
 * Returns the routing problem with those lands added and the list of pads
 * that received one. `addViaInPadVias` then drills the pads actually used.
 */
export function withViaInPadTerminals(input: SimpleRouteJson): {
  simpleRouteJson: SimpleRouteJson
  viaInPadTerminals: ViaInPadTerminal[]
} {
  if (!input.allowViaInPad)
    return { simpleRouteJson: input, viaInPadTerminals: [] }
  const copperLayers = getCopperLayerNames(input.layerCount)
  const { viaDiameter, viaToPadClearance } = getViaInPadRules(input)
  const viaHoleDiameter = input.minViaHoleDiameter
  const viaReach = viaDiameter / 2 + viaToPadClearance
  const minViaCenterSpacing =
    (viaHoleDiameter ?? viaDiameter) +
    (input.minViaHoleEdgeToViaHoleEdgeClearance ?? viaToPadClearance)
  const connMap = getSrjConnectivityMap(input)
  const srjConnectivityContext = { simpleRouteJson: input, connMap }

  const viaInPadTerminals: ViaInPadTerminal[] = []
  const viaLands: Obstacle[] = []
  const considered = new Set<string>()
  for (const connection of input.connections) {
    for (const point of connection.pointsToConnect) {
      const pcbPortId = point.pcb_port_id
      if (!pcbPortId || considered.has(pcbPortId)) continue
      considered.add(pcbPortId)
      const pad = input.obstacles.find(
        (obstacle) =>
          obstacle.circuitJsonMetadata?.pcb_port_id === pcbPortId &&
          Boolean(obstacle.componentId) &&
          !obstacle.ccwRotationDegrees &&
          obstacle.layers.length === 1 &&
          obstacle.layers[0] === point.layer,
      )
      if (!pad) continue
      // A via is drilled at the pad's centre, so only a terminal there can
      // take one.
      if (!isSamePosition(pad.center, point)) continue
      if (!canPadHoldVia({ pad }, srjConnectivityContext)) continue
      // A pad that already carries a hole (a thermal via, say) spans layers.
      const alreadySpansLayers = input.obstacles.some(
        (obstacle) =>
          obstacle.layers.length > 1 && isSamePosition(obstacle.center, point),
      )
      if (alreadySpansLayers) continue
      const padNetId = getObstacleNetId(pad, connMap)
      const blockedByTrace = (input.traces ?? []).some(
        (trace) =>
          connMap.getNetConnectedToId(trace.pcb_trace_id) !== padNetId &&
          isTraceWithinViaReach({ trace, point, viaReach, viaDiameter }),
      )
      if (blockedByTrace) continue

      // Two pads of one net can overlap from opposite sides of the board (a
      // decoupling capacitor under its ball). Their two vias would be drilled
      // closer than holes may be, and one via already joins both pads.
      const crowdsOfferedVia = viaInPadTerminals.some(
        (terminal) =>
          Math.hypot(terminal.x - point.x, terminal.y - point.y) <
          minViaCenterSpacing - VIA_IN_PAD_TOLERANCE_MM,
      )
      if (crowdsOfferedVia) continue

      viaInPadTerminals.push({
        x: point.x,
        y: point.y,
        padLayer: point.layer,
        viaDiameter,
        viaHoleDiameter,
      })
      viaLands.push(
        getViaLandObstacle({ center: point, viaDiameter, pad, copperLayers }),
      )
    }
  }
  // A via that an earlier phase drilled into a pad makes that pad a land on
  // every layer for good. Without it a later phase sees a bare via inside a
  // pad of a net it does not route, and moves it.
  for (const trace of input.traces ?? []) {
    const traceNetId = connMap.getNetConnectedToId(trace.pcb_trace_id)
    for (const routePoint of trace.route) {
      if (routePoint.route_type !== "via") continue
      const isAlreadyLand = viaInPadTerminals.some((terminal) =>
        isSamePosition(terminal, routePoint),
      )
      if (isAlreadyLand) continue
      const pad = input.obstacles.find(
        (obstacle) =>
          Boolean(obstacle.componentId) &&
          obstacle.layers.length === 1 &&
          isSamePosition(obstacle.center, routePoint) &&
          getObstacleNetId(obstacle, connMap) === traceNetId,
      )
      if (!pad) continue
      const drilledViaDiameter = routePoint.via_diameter ?? viaDiameter
      viaInPadTerminals.push({
        x: routePoint.x,
        y: routePoint.y,
        padLayer: pad.layers[0]!,
        viaDiameter: drilledViaDiameter,
        viaHoleDiameter: routePoint.via_hole_diameter ?? viaHoleDiameter,
      })
      viaLands.push(
        getViaLandObstacle({
          center: routePoint,
          viaDiameter: drilledViaDiameter,
          pad,
          copperLayers,
        }),
      )
    }
  }
  if (viaLands.length === 0)
    return { simpleRouteJson: input, viaInPadTerminals: [] }
  return {
    simpleRouteJson: {
      ...input,
      obstacles: [...input.obstacles, ...viaLands],
    },
    viaInPadTerminals,
  }
}
