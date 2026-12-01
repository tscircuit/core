import { DogboneFanoutSolver } from "@tscircuit/dogbone-solver"
import { getCopperLayerNames } from "@tscircuit/fanout-solver"
import type { PcbComponent } from "circuit-json"
import { type SrjConnectivityContext, canPadHoldVia } from "./can-pad-hold-via"
import { getObstacleNetId } from "./get-obstacle-net-id"
import {
  getSrjConnectivityMap,
  type SrjNetId,
} from "./get-srj-connectivity-map"
import { getViaInPadRules } from "./get-via-in-pad-rules"
import { isSamePosition } from "./is-same-position"
import type {
  Obstacle,
  SimpleRouteJson,
  SingleLayerConnectionPoint,
} from "./SimpleRouteJson"
import { VIA_IN_PAD_TOLERANCE_MM } from "./via-in-pad-tolerance-mm"

/** Pads farther than this from the phase's own package terminals are not at
 * risk of being enclosed by its lanes. Board-world millimetres. */
const RESERVATION_MARGIN_MM = 1.2

/** Pad centres closer than this, in mm, sit on the same pad grid position. */
const PAD_GRID_TOLERANCE_MM = 1e-4

/** Decimal places of a pad coordinate, in mm, when finding the pad grid. */
const PAD_GRID_COORDINATE_DECIMALS = 6

type PcbComponentId = PcbComponent["pcb_component_id"]
/** The port id of one pad in the dogbone problem that picks escape sites. */
type EscapeReservationPortId = string
type BoardPoint = { x: number; y: number }
type RoutePoint = NonNullable<
  SimpleRouteJson["traces"]
>[number]["route"][number]
type CopperRoutePoint = Extract<RoutePoint, { route_type: "wire" | "via" }>

/** The phase's routing problem with the copper facts every package shares. */
interface EscapeReservationContext extends SrjConnectivityContext {
  /** Points of copper that earlier phases already routed. */
  routedPoints: BoardPoint[]
  /** Terminals this phase routes. */
  terminals: SingleLayerConnectionPoint[]
  /** Package and passive pads of each net. */
  componentPadsByNetId: Record<SrjNetId, Obstacle[]>
}

interface PackageEscapeDemand {
  componentId: PcbComponentId
  /** Pads this phase routes from. */
  terminalPads: Obstacle[]
  /** Terminal pads whose net has further pads that a later phase connects. */
  tappedTerminalPads: Obstacle[]
  /** Connected pads near the lanes that a later phase must still reach. */
  pendingPads: Obstacle[]
}

/** The pads of a pad's net, the pad included. */
function getNetPads(
  pad: Obstacle,
  { connMap, componentPadsByNetId }: EscapeReservationContext,
): Obstacle[] {
  const netId = getObstacleNetId(pad, connMap)
  if (netId === undefined) return []
  return componentPadsByNetId[netId] ?? []
}

/** True when a pad shares its net with another pad, so something routes it. */
function isConnectedPad(
  pad: Obstacle,
  escapeReservationContext: EscapeReservationContext,
): boolean {
  return getNetPads(pad, escapeReservationContext).length > 1
}

/** True when this phase routes from the pad. */
function isPhaseTerminalPad(
  pad: Obstacle,
  { terminals }: EscapeReservationContext,
): boolean {
  const padPortId = pad.circuitJsonMetadata?.pcb_port_id
  if (padPortId === undefined) return false
  return terminals.some(
    (terminal) =>
      terminal.pcb_port_id === padPortId && pad.layers.includes(terminal.layer),
  )
}

/**
 * The ids a keepout of a pad's net carries, so that same-net copper may still
 * use it. The phase's own terminal ports stay off the keepout, because the
 * bus-lanes solver finds a terminal's pad by the port id in `connectedTo` and
 * would take a keepout at that pad's centre for the pad.
 */
function getKeepoutNetIds(
  pad: Obstacle,
  { terminals }: EscapeReservationContext,
): Obstacle["connectedTo"] {
  return pad.connectedTo.filter(
    (id) => !terminals.some((terminal) => terminal.pcb_port_id === id),
  )
}

/** A round keepout for the via that one pad needs to escape. */
function getViaSiteReservation(
  {
    pad,
    center,
    layers,
    viaDiameter,
  }: {
    pad: Obstacle
    center: BoardPoint
    layers: string[]
    viaDiameter: number
  },
  escapeReservationContext: EscapeReservationContext,
): Obstacle {
  return {
    type: "rect",
    // A via land is round; a square would also block diagonal neighbours.
    shape: "circle",
    layers,
    center,
    width: viaDiameter,
    height: viaDiameter,
    // Same-net copper may still use the reserved site.
    connectedTo: getKeepoutNetIds(pad, escapeReservationContext),
  }
}

/** Smallest spacing between distinct pad coordinates along one axis, in mm. */
function getGridPitch(coordinates: number[]): number {
  const sorted = [
    ...new Set(
      coordinates.map((coordinate) =>
        Number(coordinate.toFixed(PAD_GRID_COORDINATE_DECIMALS)),
      ),
    ),
  ].sort((a, b) => a - b)
  return Math.min(
    ...sorted.slice(1).map((coordinate, index) => coordinate - sorted[index]!),
  )
}

/** True when a pad of the same layer sits at the given grid offset. */
function hasGridNeighbour({
  pad,
  pads,
  dx,
  dy,
}: {
  pad: Obstacle
  pads: Obstacle[]
  dx: number
  dy: number
}): boolean {
  return pads.some(
    (other) =>
      other.layers[0] === pad.layers[0] &&
      Math.abs(other.center.x - (pad.center.x + dx)) < PAD_GRID_TOLERANCE_MM &&
      Math.abs(other.center.y - (pad.center.y + dy)) < PAD_GRID_TOLERANCE_MM,
  )
}

/**
 * A pad on the edge of its pad field can leave sideways on its own layer.
 * Only a pad with a neighbour on every side depends on a via.
 */
function isPadEnclosedByPads({
  pad,
  pads,
  pitchX,
  pitchY,
}: {
  pad: Obstacle
  pads: Obstacle[]
  pitchX: number
  pitchY: number
}): boolean {
  return (
    hasGridNeighbour({ pad, pads, dx: pitchX, dy: 0 }) &&
    hasGridNeighbour({ pad, pads, dx: -pitchX, dy: 0 }) &&
    hasGridNeighbour({ pad, pads, dx: 0, dy: pitchY }) &&
    hasGridNeighbour({ pad, pads, dx: 0, dy: -pitchY })
  )
}

/** Packages touched by this phase, with their still-unrouted connected pads. */
function getPackageEscapeDemands(
  escapeReservationContext: EscapeReservationContext,
): PackageEscapeDemand[] {
  const { simpleRouteJson, routedPoints } = escapeReservationContext
  const padsByComponentId: Record<PcbComponentId, Obstacle[]> = {}
  for (const obstacle of simpleRouteJson.obstacles) {
    if (!obstacle.componentId || obstacle.layers.length !== 1) continue
    padsByComponentId[obstacle.componentId] ??= []
    padsByComponentId[obstacle.componentId]!.push(obstacle)
  }
  const demands: PackageEscapeDemand[] = []
  for (const [componentId, pads] of Object.entries(padsByComponentId)) {
    const terminalPads = pads.filter((pad) =>
      isPhaseTerminalPad(pad, escapeReservationContext),
    )
    // Local dogbones are only meaningful on a two-dimensional pad grid.
    if (
      terminalPads.length === 0 ||
      new Set(
        pads.map((pad) => pad.center.x.toFixed(PAD_GRID_COORDINATE_DECIMALS)),
      ).size < 2 ||
      new Set(
        pads.map((pad) => pad.center.y.toFixed(PAD_GRID_COORDINATE_DECIMALS)),
      ).size < 2
    )
      continue
    const minX =
      Math.min(...terminalPads.map((pad) => pad.center.x)) -
      RESERVATION_MARGIN_MM
    const maxX =
      Math.max(...terminalPads.map((pad) => pad.center.x)) +
      RESERVATION_MARGIN_MM
    const minY =
      Math.min(...terminalPads.map((pad) => pad.center.y)) -
      RESERVATION_MARGIN_MM
    const maxY =
      Math.max(...terminalPads.map((pad) => pad.center.y)) +
      RESERVATION_MARGIN_MM
    const pitchX = getGridPitch(pads.map((pad) => pad.center.x))
    const pitchY = getGridPitch(pads.map((pad) => pad.center.y))
    const pendingPads = pads.filter(
      (pad) =>
        !terminalPads.includes(pad) &&
        (simpleRouteJson.allowViaInPad === true ||
          isPadEnclosedByPads({ pad, pads, pitchX, pitchY })) &&
        isConnectedPad(pad, escapeReservationContext) &&
        pad.center.x >= minX &&
        pad.center.x <= maxX &&
        pad.center.y >= minY &&
        pad.center.y <= maxY &&
        // Copper already attached to the pad is its escape.
        !routedPoints.some((point) => isSamePosition(point, pad.center)),
    )
    // A termination or test point on a lane's net is routed after the lane
    // and joins it at one of these pads.
    const tappedTerminalPads = terminalPads.filter((pad) =>
      getNetPads(pad, escapeReservationContext).some(
        (netPad) => !isPhaseTerminalPad(netPad, escapeReservationContext),
      ),
    )
    if (pendingPads.length > 0 || tappedTerminalPads.length > 0)
      demands.push({
        componentId,
        terminalPads,
        tappedTerminalPads,
        pendingPads,
      })
  }
  return demands
}

/** Best-effort local via sites for the given pads of one package. */
function matchEscapeSites({
  simpleRouteJson,
  componentId,
  pads,
}: {
  simpleRouteJson: SimpleRouteJson
  componentId: PcbComponentId
  pads: Obstacle[]
}): Map<Obstacle, BoardPoint> {
  const siteByPad = new Map<Obstacle, BoardPoint>()
  if (pads.length === 0) return siteByPad
  const padByReservationPortId: Record<EscapeReservationPortId, Obstacle> =
    Object.fromEntries(
      pads.map((pad, index) => [
        `escape_reservation_${componentId}_${index}`,
        pad,
      ]),
    )
  const solver = new DogboneFanoutSolver({
    input: {
      ...simpleRouteJson,
      connections: Object.entries(padByReservationPortId).map(
        ([reservationPortId, pad]) => ({
          name: reservationPortId,
          pointsToConnect: [
            {
              x: pad.center.x,
              y: pad.center.y,
              layer: pad.layers[0]!,
              pcb_port_id: reservationPortId,
            },
          ],
        }),
      ),
    },
    allowUnassignedPads: true,
  })
  solver.solve()
  if (!solver.solved) return siteByPad
  for (const trace of solver.getOutput()) {
    // Each escape connects the port it was requested for.
    const pad = trace.connectsTo
      ?.map((portId) => padByReservationPortId[portId])
      .find((reservedPad) => reservedPad !== undefined)
    const via = trace.route.find((point) => point.route_type === "via")
    if (pad && via) siteByPad.set(pad, { x: via.x, y: via.y })
  }
  return siteByPad
}

/**
 * Pads of parts placed under or between the packages (back-side decoupling, a
 * termination) are enclosed by the same lanes. With via-in-pad, keep them
 * drillable.
 */
function getEnclosedPassivePadReservations(
  {
    demands,
    copperLayers,
  }: { demands: PackageEscapeDemand[]; copperLayers: string[] },
  escapeReservationContext: EscapeReservationContext,
): Obstacle[] {
  const { simpleRouteJson, routedPoints, terminals } = escapeReservationContext
  const { viaDiameter } = getViaInPadRules(simpleRouteJson)
  const packagePads = demands.flatMap((demand) => demand.terminalPads)
  const packageIds = new Set(demands.map((demand) => demand.componentId))
  const minX = Math.min(...packagePads.map((pad) => pad.center.x))
  const maxX = Math.max(...packagePads.map((pad) => pad.center.x))
  const minY = Math.min(...packagePads.map((pad) => pad.center.y))
  const maxY = Math.max(...packagePads.map((pad) => pad.center.y))
  return simpleRouteJson.obstacles
    .filter(
      (pad) =>
        pad.componentId &&
        !packageIds.has(pad.componentId) &&
        pad.layers.length === 1 &&
        Math.min(pad.width, pad.height) >=
          viaDiameter - VIA_IN_PAD_TOLERANCE_MM &&
        isConnectedPad(pad, escapeReservationContext) &&
        pad.center.x >= minX &&
        pad.center.x <= maxX &&
        pad.center.y >= minY &&
        pad.center.y <= maxY &&
        ![...routedPoints, ...terminals].some((point) =>
          isSamePosition(point, pad.center),
        ),
    )
    .map((pad) =>
      getViaSiteReservation(
        {
          pad,
          center: { ...pad.center },
          layers: copperLayers.filter((layer) => layer !== pad.layers[0]),
          viaDiameter,
        },
        escapeReservationContext,
      ),
    )
}

/**
 * The pads of one package that get a via in the pad itself. With via-in-pad
 * the escape via can sit in the pad. Keeping that one spot clear on the other
 * layers costs no site between pads. A lane terminal whose net continues gets
 * the same spot, so its tap can drop straight down from the pad. A pad that
 * cannot be drilled, such as one over a passive of another net, still needs
 * a site between pads.
 */
function getDrilledPads(
  { pendingPads, tappedTerminalPads }: PackageEscapeDemand,
  escapeReservationContext: EscapeReservationContext,
): Obstacle[] {
  if (!escapeReservationContext.simpleRouteJson.allowViaInPad) return []
  return [...pendingPads, ...tappedTerminalPads].filter((pad) =>
    canPadHoldVia({ pad }, escapeReservationContext),
  )
}

/** One keepout per pending pad of each package, in the pad or at a site
 * chosen together with the sites the phase's own pads need. */
function getViaSiteReservations(
  {
    demands,
    copperLayers,
  }: { demands: PackageEscapeDemand[]; copperLayers: string[] },
  escapeReservationContext: EscapeReservationContext,
): Obstacle[] {
  const { simpleRouteJson } = escapeReservationContext
  const { viaDiameter } = getViaInPadRules(simpleRouteJson)
  const reservations: Obstacle[] = []
  for (const demand of demands) {
    const drilledPads = getDrilledPads(demand, escapeReservationContext)
    for (const pad of drilledPads) {
      reservations.push(
        getViaSiteReservation(
          {
            pad,
            center: { ...pad.center },
            layers: copperLayers.filter((layer) => layer !== pad.layers[0]),
            viaDiameter,
          },
          escapeReservationContext,
        ),
      )
    }
    const sitePads = demand.pendingPads.filter(
      (pad) => !drilledPads.includes(pad),
    )
    if (sitePads.length === 0) continue
    const siteByPad = matchEscapeSites({
      simpleRouteJson,
      componentId: demand.componentId,
      pads: [...demand.terminalPads, ...sitePads],
    })
    for (const pad of sitePads) {
      const site = siteByPad.get(pad)
      if (!site) continue
      reservations.push(
        getViaSiteReservation(
          { pad, center: site, layers: [...copperLayers], viaDiameter },
          escapeReservationContext,
        ),
      )
    }
  }
  return reservations
}

/**
 * Bus lanes escape their own package pads through local vias and then tune
 * length on every permitted layer, including underneath the package. Pads of
 * the same package that a later phase must still connect (power, ground,
 * other signals) need one of their adjacent via sites to stay free, or they
 * can never be reached again.
 *
 * Returns one keepout obstacle per pending pad, at a via site chosen together
 * with the sites the phase's own pads need, so reserving them never removes
 * the last site of a lane terminal. Pads with no legal site (for example over
 * a back-side passive) get no reservation. Board-world mm, +X right, +Y up.
 */
export function getBusLanesEscapeReservations(
  simpleRouteJson: SimpleRouteJson,
): Obstacle[] {
  const copperLayers = getCopperLayerNames(simpleRouteJson.layerCount)
  const connMap = getSrjConnectivityMap(simpleRouteJson)
  const componentPadsByNetId: Record<SrjNetId, Obstacle[]> = {}
  for (const obstacle of simpleRouteJson.obstacles) {
    const netId = getObstacleNetId(obstacle, connMap)
    if (!obstacle.componentId || netId === undefined) continue
    componentPadsByNetId[netId] ??= []
    componentPadsByNetId[netId]!.push(obstacle)
  }
  const escapeReservationContext: EscapeReservationContext = {
    simpleRouteJson,
    connMap,
    routedPoints: (simpleRouteJson.traces ?? []).flatMap((trace) =>
      trace.route.filter(
        (point): point is CopperRoutePoint =>
          point.route_type === "wire" || point.route_type === "via",
      ),
    ),
    terminals: simpleRouteJson.connections.flatMap(
      (connection) => connection.pointsToConnect,
    ),
    componentPadsByNetId,
  }
  const demands = getPackageEscapeDemands(escapeReservationContext)
  if (!simpleRouteJson.allowViaInPad)
    return getViaSiteReservations(
      { demands, copperLayers },
      escapeReservationContext,
    )
  return [
    ...getEnclosedPassivePadReservations(
      { demands, copperLayers },
      escapeReservationContext,
    ),
    ...getViaSiteReservations(
      { demands, copperLayers },
      escapeReservationContext,
    ),
  ]
}
