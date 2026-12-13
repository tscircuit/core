import { DogboneFanoutSolver } from "@tscircuit/dogbone-solver"
import { getCopperLayerNames } from "@tscircuit/fanout-solver"
import { ConnectivityMap } from "circuit-json-to-connectivity-map"
import type { Obstacle, Point, SimpleRouteJson, Terminal } from "./types"

/** Positions and sizes closer than this, in mm, are the same. */
const VIA_IN_PAD_TOLERANCE_MM = 1e-6

/** Via land diameter, in mm, for a board that sets no via size. */
const DEFAULT_VIA_DIAMETER_MM = 0.6

/** Via-to-pad clearance, in mm, for a board that sets no clearance. */
const DEFAULT_VIA_TO_PAD_CLEARANCE_MM = 0.1

/** Pads farther than this from the request's own package terminals are not at
 * risk of being enclosed by its lanes. Board-world millimetres. */
const RESERVATION_MARGIN_MM = 1.2

/** Decimal places of a pad coordinate, in mm, when finding the pad grid. */
const PAD_GRID_COORDINATE_DECIMALS = 6

/** The `componentId` of a package's pads. */
type PcbComponentId = string
/** A net of the id-only connectivity map of one request. */
type SrjNetId = string
/** The port id of one pad in the dogbone problem that picks escape sites. */
type EscapeReservationPortId = string
type BoardPoint = Point
/** A pad as Core sends it, with the port it comes from. */
type PortPad = Obstacle & { circuitJsonMetadata?: { pcb_port_id?: string } }

/** True when two board-world points are the same position. */
function isSamePosition(a: BoardPoint, b: BoardPoint): boolean {
  return Math.hypot(a.x - b.x, a.y - b.y) < VIA_IN_PAD_TOLERANCE_MM
}

/** The land diameter of a via drilled into a pad and the clearance it keeps
 * from pads of other nets, from the board's rules, in mm. */
function getViaInPadRules(input: SimpleRouteJson): {
  viaDiameter: number
  viaToPadClearance: number
} {
  return {
    viaDiameter: input.minViaPadDiameter ?? DEFAULT_VIA_DIAMETER_MM,
    viaToPadClearance:
      input.minViaEdgeToPadEdgeClearance ??
      input.minTraceToPadEdgeClearance ??
      input.defaultObstacleMargin ??
      DEFAULT_VIA_TO_PAD_CLEARANCE_MM,
  }
}

/**
 * Which copper of a request belongs to one net, from ids only. A pad lists
 * every id of its net in `connectedTo`, so one obstacle joins its whole net. A
 * connection joins its name, its source trace and its terminals; a supplied
 * trace joins its id, its connection and its source trace.
 */
function getIdConnectivityMap(input: SimpleRouteJson): ConnectivityMap {
  const connMap = new ConnectivityMap({})
  const isId = (id: string | undefined): id is string => Boolean(id)
  const obstacleIdGroups = input.obstacles.map(
    (obstacle) => obstacle.connectedTo,
  )
  const connectionIdGroups = input.connections.map((connection) =>
    [
      connection.name,
      connection.source_trace_id,
      ...connection.pointsToConnect.flatMap((point) => [
        point.pcb_port_id,
        point.pointId,
      ]),
    ].filter(isId),
  )
  const traceIdGroups = (input.traces ?? []).map((trace) =>
    [trace.pcb_trace_id, trace.connection_name, trace.source_trace_id].filter(
      isId,
    ),
  )
  connMap.addConnections(
    [...obstacleIdGroups, ...connectionIdGroups, ...traceIdGroups].filter(
      (idGroup) => idGroup.length > 0,
    ),
  )
  return connMap
}

/** The net of an obstacle, or undefined for copper that belongs to none. */
function getObstacleNetId(
  obstacle: Obstacle,
  connMap: ConnectivityMap,
): SrjNetId | undefined {
  const [connectedId] = obstacle.connectedTo
  if (connectedId === undefined) return undefined
  return connMap.getNetConnectedToId(connectedId)
}

/** A request together with the nets of its copper. */
interface SrjConnectivityContext {
  simpleRouteJson: SimpleRouteJson
  connMap: ConnectivityMap
}

/**
 * True when a through via drilled at the centre of `pad` stays inside the pad
 * and keeps the via-to-pad clearance from every pad and keepout of another
 * net, on any layer (a passive on the far side under a ball, for example).
 */
function canPadHoldVia(
  { pad }: { pad: Obstacle },
  { simpleRouteJson, connMap }: SrjConnectivityContext,
): boolean {
  const { viaDiameter, viaToPadClearance } = getViaInPadRules(simpleRouteJson)
  const viaReach = viaDiameter / 2 + viaToPadClearance
  // The via land must not grow the pad.
  if (Math.min(pad.width, pad.height) < viaDiameter - VIA_IN_PAD_TOLERANCE_MM)
    return false
  const padNetId = getObstacleNetId(pad, connMap)
  return !simpleRouteJson.obstacles.some((obstacle) => {
    if (
      obstacle === pad ||
      (padNetId !== undefined &&
        getObstacleNetId(obstacle, connMap) === padNetId)
    )
      return false
    const dx = Math.max(
      Math.abs(obstacle.center.x - pad.center.x) - obstacle.width / 2,
      0,
    )
    const dy = Math.max(
      Math.abs(obstacle.center.y - pad.center.y) - obstacle.height / 2,
      0,
    )
    return Math.hypot(dx, dy) < viaReach - VIA_IN_PAD_TOLERANCE_MM
  })
}

/** The request's routing problem with the copper facts every package shares. */
interface EscapeReservationContext extends SrjConnectivityContext {
  /** Points of copper that earlier requests already routed. */
  routedPoints: BoardPoint[]
  /** Terminals this request routes. */
  terminals: Terminal[]
  /** Package and passive pads of each net. */
  componentPadsByNetId: Record<SrjNetId, Obstacle[]>
}

interface PackageEscapeDemand {
  componentId: PcbComponentId
  /** Pads this request routes from. */
  terminalPads: Obstacle[]
  /** Terminal pads whose net has further pads that a later request connects. */
  tappedTerminalPads: Obstacle[]
  /** Connected pads near the lanes that a later request must still reach. */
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

/** True when this request routes from the pad. */
function isRequestTerminalPad(
  pad: PortPad,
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
 * use it. The request's own terminal ports stay off the keepout, because the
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

/** Packages touched by this request, with their still-unrouted connected pads. */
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
  const future = {
    ...escapeReservationContext,
    terminals:
      simpleRouteJson.pendingRoutingAccess?.flatMap((request) =>
        request.connections.flatMap((connection) => connection.pointsToConnect),
      ) ?? [],
  }
  const demands: PackageEscapeDemand[] = []
  for (const [componentId, pads] of Object.entries(padsByComponentId)) {
    const terminalPads = pads.filter((pad) =>
      isRequestTerminalPad(pad, escapeReservationContext),
    )
    const futurePads = pads.filter(
      (pad) => !terminalPads.includes(pad) && isRequestTerminalPad(pad, future),
    )
    // Local dogbones are only meaningful on a two-dimensional pad grid.
    if (
      new Set(
        pads.map((pad) => pad.center.x.toFixed(PAD_GRID_COORDINATE_DECIMALS)),
      ).size < 2 ||
      new Set(
        pads.map((pad) => pad.center.y.toFixed(PAD_GRID_COORDINATE_DECIMALS)),
      ).size < 2
    )
      continue
    let reservationPads = terminalPads
    if (reservationPads.length === 0) reservationPads = futurePads
    if (reservationPads.length === 0) reservationPads = pads
    const minX =
      Math.min(...reservationPads.map((pad) => pad.center.x)) -
      RESERVATION_MARGIN_MM
    const maxX =
      Math.max(...reservationPads.map((pad) => pad.center.x)) +
      RESERVATION_MARGIN_MM
    const minY =
      Math.min(...reservationPads.map((pad) => pad.center.y)) -
      RESERVATION_MARGIN_MM
    const maxY =
      Math.max(...reservationPads.map((pad) => pad.center.y)) +
      RESERVATION_MARGIN_MM
    // Later bus copper can enclose edge pads as well as interior pads.
    const pendingPads = pads.filter(
      (pad) =>
        !terminalPads.includes(pad) &&
        isConnectedPad(pad, escapeReservationContext) &&
        (futurePads.includes(pad) ||
          (pad.center.x >= minX &&
            pad.center.x <= maxX &&
            pad.center.y >= minY &&
            pad.center.y <= maxY)) &&
        // Copper already attached to the pad is its escape.
        !routedPoints.some((point) => isSamePosition(point, pad.center)),
    )
    // A termination or test point on a lane's net is routed after the lane
    // and joins it at one of these pads.
    const tappedTerminalPads = terminalPads.filter((pad) =>
      getNetPads(pad, escapeReservationContext).some(
        (netPad) => !isRequestTerminalPad(netPad, escapeReservationContext),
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
      // Every obstacle of a request is a rectangle or a circle in one.
      obstacles: simpleRouteJson.obstacles.map((obstacle) => ({
        ...obstacle,
        type: "rect" as const,
      })),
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
 * chosen together with the sites the request's own pads need. */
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
 * the same package that a later request must still connect (power, ground,
 * other signals) need one of their adjacent via sites to stay free, or they
 * can never be reached again.
 *
 * Returns one keepout obstacle per pending pad, at a via site chosen together
 * with the sites the request's own pads need, so reserving them never removes
 * the last site of a lane terminal. Pads with no legal site (for example over
 * a back-side passive) get no reservation. Board-world mm, +X right, +Y up.
 */
export function getEscapeSiteReservations(
  simpleRouteJson: SimpleRouteJson,
): Obstacle[] {
  const copperLayers = getCopperLayerNames(simpleRouteJson.layerCount)
  const connMap = getIdConnectivityMap(simpleRouteJson)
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
        (point) => point.route_type === "wire" || point.route_type === "via",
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

