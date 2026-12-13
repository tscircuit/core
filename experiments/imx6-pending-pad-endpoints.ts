import { getCopperLayerNames } from "@tscircuit/fanout-solver"
import { applyDrcTolerances } from "./apply-drc-tolerances"
import { getConnectedPadGroups } from "./connected-pad-groups"
import {
  expandedSignalSites,
  MAX_SITE_SURFACE_LENGTH,
} from "./expanded-signal-sites"
import { distance } from "./geometry"
import { getPadEscape } from "./pad-escape"
import type {
  Obstacle,
  PcbPortId,
  Point,
  SimpleRouteJson,
  Terminal,
  Trace,
} from "./types"
import {
  type Copper,
  clearanceToCopper,
  fixedCopper,
  routeCopper,
} from "./vector-scene"

type PortPad = Obstacle & { circuitJsonMetadata?: { pcb_port_id?: string } }

/** An id that copper carries in `connectedTo`: a port, source trace or net. */
type NetMemberId = Obstacle["connectedTo"][number]

/** A pad of a net that no connection or supplied trace in this request owns:
 * a later request still has to escape from it. */
export type PendingPad = { pad: Obstacle; port: string; owners: NetMemberId[] }

// The caches below key on a request or its obstacle list. The solver never
// changes either in place (its tests check that inputs stay unchanged), the
// same rule its other request caches rely on.

/** Pads of nets that join at least two native ports but that this request
 * neither routes nor receives as supplied copper. */
export function getPendingPads(input: SimpleRouteJson): PendingPad[] {
  const assigned = new Set([
    ...input.connections.flatMap((connection) => [
      connection.name,
      connection.source_trace_id,
      ...connection.pointsToConnect.flatMap((point) => [
        point.pointId,
        point.pcb_port_id,
      ]),
    ]),
    ...(input.traces ?? []).flatMap((trace) => [
      trace.connection_name,
      trace.source_trace_id,
    ]),
  ])
  const result: PendingPad[] = []
  for (const { owners, pads } of getPadNets(input.obstacles)) {
    result.push(...pads.filter(({ pad, port }) => {
      if (assigned.has(port)) return false
      return !(input.traces ?? []).some(trace =>
        trace.connectsTo?.includes(port) ||
        [trace.route[0], trace.route.at(-1)].some(endpoint =>
          endpoint?.route_type === "wire" &&
          pad.layers.includes(endpoint.layer) &&
          Math.hypot(endpoint.x - pad.center.x, endpoint.y - pad.center.y) <= 1e-8,
        ),
      )
    }))
  }
  return result
}

type PadNet = { owners: NetMemberId[]; pads: PendingPad[] }
// Tuning asks for the pending pads of many requests that share one obstacle
// list, so the nets of its pads are found once per list.
const padNetCache = new WeakMap<Obstacle[], PadNet[]>()

/** Nets of native pads that join at least two ports, with their pads. */
function getPadNets(obstacles: Obstacle[]): PadNet[] {
  const cached = padNetCache.get(obstacles)
  if (cached) return cached
  const result: PadNet[] = []
  for (const group of getConnectedPadGroups(
    obstacles.filter((pad) => pad.componentId),
  )) {
    if (group.size < 2) continue
    const owners = [...new Set([...group].flatMap((pad) => pad.connectedTo))]
    const pads = [...group].flatMap((pad) => {
      const port = (pad as PortPad).circuitJsonMetadata?.pcb_port_id
      return port ? [{ pad, port, owners }] : []
    })
    if (new Set(pads.map((p) => p.port)).size >= 2)
      result.push({ owners, pads })
  }
  padNetCache.set(obstacles, result)
  return result
}

/** One expanded site as copper: its surface escape and its via. */
type Site = Copper[]

/** Via sites of one pending pad: the solver's own, beside the native pads,
 * and those Core reserved for the pad's net. */
type PadSites = { own: Site[]; reserved: Site[] }

/** Longest straight escape from a pending pad to a keepout Core reserved for
 * its net, in mm. Core places its keepouts on its own grid, so a pad's nearest
 * clear one can lie a little beyond the solver's own sites. Checking such an
 * escape needs no search, only clearance from other nets. */
const MAX_RESERVED_ESCAPE_LENGTH = 2.5

// Sites beside the native pads alone depend only on the pads and the design
// rules, so one board computes each pad once however its requests are spread.
const siteCache = new WeakMap<object, Map<string, PadSites>>()
const requestCollections = new Set([
  "obstacles",
  "traces",
  "connections",
  "buses",
  "differentialPairs",
  "pendingRoutingAccess",
  "plannedRoute",
])

/** Via sites of one pending pad: those the solver's own expanded signal site
 * generator finds beside the native pads, and those Core reserved for the
 * pad's net. Copper is checked against them separately. */
function pendingViaSites(
  input: SimpleRouteJson,
  rules: string,
  pending: PendingPad,
): PadSites {
  const cache = siteCache.get(input.obstacles) ?? new Map<string, PadSites>()
  siteCache.set(input.obstacles, cache)
  const key = `${rules}|${pending.port}`
  const cached = cache.get(key)
  if (cached) return cached
  const { pad, port } = pending
  const point: Terminal = {
    x: pad.center.x,
    y: pad.center.y,
    layer: pad.layers[0],
    layers: pad.layers,
    pcb_port_id: port,
  }
  const connection = { name: port, pointsToConnect: [point, point] }
  // Only copper within a site's reach can block it. Pads up to twice that far
  // are kept so the search still finds its own pitch; the rest of the board
  // only slowed this search sixteenfold.
  const reach = 2 * getGeneratedSiteReach(input, siteClearance(input))
  const obstacles = input.obstacles.filter(
    (o) =>
      Math.hypot(o.center.x - pad.center.x, o.center.y - pad.center.y) -
        Math.hypot(o.width, o.height) / 2 <
      reach,
  )
  const search = expandedSignalSites({
    input: { ...input, obstacles, connections: [connection], traces: [] },
    connection,
    targetLayer: getCopperLayerNames(input.layerCount).at(-1)!,
  })
  let step = search.next()
  while (!step.done) step = search.next()
  const result = {
    own: step.value[0].map((site) =>
      fixedCopper({ ...input, obstacles: [], traces: [site.escape] }),
    ),
    reserved: reservedViaSites(input, obstacles, pending),
  }
  cache.set(key, result)
  return result
}

/**
 * Via sites that Core reserved for the pad's net (tscircuit/core#5995): round
 * keepouts of no component that carry the net. A keepout names the net, not
 * the pad, so it is a site of every pending pad of the net that reaches it in
 * one straight escape on the pad's layer, at most MAX_RESERVED_ESCAPE_LENGTH
 * long and clear of every other net. Copper cannot take the keepout itself,
 * so only that escape can be cut.
 */
export function reservedViaSites(
  input: SimpleRouteJson,
  obstacles: Obstacle[],
  { pad, owners }: PendingPad,
): Site[] {
  const net = new Set<NetMemberId>(owners)
  const onNet = (o: Obstacle) => o.connectedTo.some((id) => net.has(id))
  const keepouts = obstacles.filter(
    (o) =>
      !o.componentId &&
      onNet(o) &&
      distance(o.center, pad.center) <= MAX_RESERVED_ESCAPE_LENGTH,
  )
  if (!keepouts.length) return []
  const layer = pad.layers[0]
  const otherNets = fixedCopper({
    ...input,
    obstacles: obstacles.filter((o) => !onNet(o)),
    traces: [],
  }).filter((c) => c.layer === layer)
  const clearance = siteClearance(input)
  const radius = input.minTraceWidth / 2
  return keepouts.flatMap((keepout) => {
    const escape = { a: pad.center, b: keepout.center, radius, layer, owners }
    if (
      otherNets.some(
        (c) => clearanceToCopper(escape.a, escape.b, c) - radius < clearance,
      )
    )
      return []
    const via = keepout.layers.map((viaLayer) => ({
      a: keepout.center,
      b: keepout.center,
      radius: keepout.width / 2,
      layer: viaLayer,
      owners,
    }))
    return [[escape, ...via]]
  })
}

/** Clearance a pending pad's via site keeps from other copper. */
function siteClearance(input: SimpleRouteJson): number {
  return (
    input.minTraceToPadEdgeClearance ?? input.defaultObstacleMargin ?? 0.075
  )
}

/** Farthest the solver's own via sites reach from their pad's centre, with
 * clearance. Board-world millimetres. */
function getGeneratedSiteReach(
  input: SimpleRouteJson,
  clearance: number,
): number {
  return (
    MAX_SITE_SURFACE_LENGTH + (input.minViaPadDiameter ?? 0.3) / 2 + clearance
  )
}

/** Farthest any via site of a pending pad reaches from its centre, with
 * clearance: copper beyond this cannot block one of them. Board-world
 * millimetres. */
function getSiteReach(input: SimpleRouteJson, clearance: number): number {
  return Math.max(
    getGeneratedSiteReach(input, clearance),
    MAX_RESERVED_ESCAPE_LENGTH +
      (input.minViaPadDiameter ?? 0.3) / 2 +
      clearance,
  )
}

/** Whether any of `copper` comes within `clearance` of the via site. */
function siteIsBlocked(params: {
  site: Site
  copper: Copper[]
  clearance: number
}): boolean {
  const { site, copper, clearance } = params
  return site.some((part) =>
    copper.some(
      (c) =>
        c.layer === part.layer &&
        clearanceToCopper(part.a, part.b, c) - part.radius < clearance,
    ),
  )
}

/** Keepouts covering a via site: one box per copper part, which are its
 * escape wires and its via. */
function getViaSiteKeepouts(site: Site): Obstacle[] {
  return site.map((part) => ({
    type: "rect",
    center: { x: (part.a.x + part.b.x) / 2, y: (part.a.y + part.b.y) / 2 },
    width: Math.abs(part.b.x - part.a.x) + 2 * part.radius,
    height: Math.abs(part.b.y - part.a.y) + 2 * part.radius,
    layers: [part.layer],
    connectedTo: [],
  }))
}

/** What a guard needs from its request alone. Tuning builds a guard for each
 * lane on each pass over one request, so this is computed once per request. */
type PreparedRequest = {
  pending: PendingPad[]
  rules: string
  /** Sites of each pending pad that the request's supplied copper blocks,
   * found when a bank first comes near the pad. */
  closedSites: Map<PendingPad, Set<Site>>
}
const preparedRequests = new WeakMap<SimpleRouteJson, PreparedRequest>()

function prepareRequest(input: SimpleRouteJson): PreparedRequest {
  const cached = preparedRequests.get(input)
  if (cached) return cached
  const targetLayer = getCopperLayerNames(input.layerCount).at(-1)!
  const result = {
    pending: getPendingPads(input).filter(
      (p) => !p.pad.layers.includes(targetLayer),
    ),
    rules: JSON.stringify(
      Object.entries(input).filter(([name]) => !requestCollections.has(name)),
    ),
    closedSites: new Map(),
  }
  preparedRequests.set(input, result)
  return result
}

/** Copper of one supplied route, its bounds, and the sites of each pending
 * pad that it blocks. */
type RouteBlocks = {
  copper: Copper[]
  bounds: { minX: number; maxX: number; minY: number; maxY: number }
  sitesByPad: Map<PendingPad, Site[]>
}
// Tuning gives each lane its own request, but the requests share most of their
// supplied routes: the board's earlier routes and the lanes finished so far.
// So the sites a route blocks are found once per route. Routes are replaced,
// never edited in place, so the route array is the key.
const routeBlocks = new WeakMap<Trace["route"], RouteBlocks>()

/** The sites of `pending` that the supplied `trace` blocks. */
function sitesBlockedByRoute(
  params: { input: SimpleRouteJson; rules: string; trace: Trace },
  pending: PendingPad,
  reach: number,
): Site[] {
  const { input, rules, trace } = params
  let entry = routeBlocks.get(trace.route)
  if (!entry) {
    const copper = fixedCopper({ ...input, obstacles: [], traces: [trace] })
    const bounds = {
      minX: Infinity,
      maxX: -Infinity,
      minY: Infinity,
      maxY: -Infinity,
    }
    for (const c of copper)
      for (const p of [c.a, c.b]) {
        bounds.minX = Math.min(bounds.minX, p.x - c.radius)
        bounds.maxX = Math.max(bounds.maxX, p.x + c.radius)
        bounds.minY = Math.min(bounds.minY, p.y - c.radius)
        bounds.maxY = Math.max(bounds.maxY, p.y + c.radius)
      }
    entry = { copper, bounds, sitesByPad: new Map() }
    routeBlocks.set(trace.route, entry)
  }
  const { x, y } = pending.pad.center
  const { bounds } = entry
  if (
    x < bounds.minX - reach ||
    x > bounds.maxX + reach ||
    y < bounds.minY - reach ||
    y > bounds.maxY + reach
  )
    return []
  let result = entry.sitesByPad.get(pending)
  if (!result) {
    const nearby = entry.copper.filter(
      (c) =>
        clearanceToCopper(pending.pad.center, pending.pad.center, c) < reach,
    )
    const clearance = siteClearance(input)
    const { own, reserved } = pendingViaSites(input, rules, pending)
    result = nearby.length
      ? [...own, ...reserved].filter((site) =>
          siteIsBlocked({ site, copper: nearby, clearance }),
        )
      : []
    entry.sitesByPad.set(pending, result)
  }
  return result
}

/** Tuning is optional copper: it may use a pending pad's via sites only while
 * that pad keeps at least one. A site counts while neither the supplied copper
 * nor `traces` blocks it. Board coordinates in mm, +X right, +Y up. */
export function createPendingViaSiteGuard(params: {
  input: SimpleRouteJson
  traces: Trace[]
  /** Whether a site Core reserved for the pad's net counts too, or only the
   * solver's own sites beside the pad. */
  countReservedSites: boolean
}): (path: Point[], layer: string, width: number) => boolean {
  const { input, traces, countReservedSites } = params
  const clearance = siteClearance(input)
  // Every site and escape of a pending pad stays within this distance of its
  // centre, so copper farther away cannot block one of them.
  const reach = getSiteReach(input, clearance)
  // Most banks are rejected by cheaper checks first: prepare on first use.
  let prepared: { request: PreparedRequest; placed: Copper[] } | undefined
  const placedNearPad = new Map<PendingPad, Copper[]>()
  /** Sites of `pending` that the supplied copper blocks. */
  const closedSites = (request: PreparedRequest, pending: PendingPad) => {
    let closed = request.closedSites.get(pending)
    if (!closed) {
      closed = new Set()
      for (const trace of input.traces ?? [])
        for (const site of sitesBlockedByRoute(
          { input, rules: request.rules, trace },
          pending,
          reach,
        ))
          closed.add(site)
      request.closedSites.set(pending, closed)
    }
    return closed
  }
  return (path, layer, width) => {
    prepared ??= {
      request: prepareRequest(input),
      placed: fixedCopper({ ...input, obstacles: [], traces }),
    }
    const { request, placed } = prepared
    const bank = routeCopper({
      type: "pcb_trace",
      pcb_trace_id: "pending_via_site_bank",
      route: path.map((p) => ({
        ...p,
        route_type: "wire" as const,
        layer,
        width,
      })),
    })
    const near = (p: PendingPad, c: Copper): boolean =>
      clearanceToCopper(p.pad.center, p.pad.center, c) < reach
    const margin = reach + width / 2
    const minX = Math.min(...path.map((p) => p.x)) - margin
    const maxX = Math.max(...path.map((p) => p.x)) + margin
    const minY = Math.min(...path.map((p) => p.y)) - margin
    const maxY = Math.max(...path.map((p) => p.y)) + margin
    return request.pending.every((p) => {
      const { x, y } = p.pad.center
      if (x < minX || x > maxX || y < minY || y > maxY) return true
      if (!bank.some((c) => near(p, c))) return true
      const closed = closedSites(request, p)
      let placedNear = placedNearPad.get(p)
      if (!placedNear) {
        placedNear = placed.filter((c) => near(p, c))
        placedNearPad.set(p, placedNear)
      }
      const bankNear = bank.filter((c) => near(p, c))
      // The bank may close sites as long as one stays open. A pad with no
      // open site left is not the bank's to keep.
      let anyOpen = false
      const { own, reserved } = pendingViaSites(input, request.rules, p)
      for (const site of countReservedSites ? [...own, ...reserved] : own) {
        if (
          closed.has(site) ||
          siteIsBlocked({ site, copper: placedNear, clearance })
        )
          continue
        if (!siteIsBlocked({ site, copper: bankNear, clearance })) return true
        anyOpen = true
      }
      return !anyOpen
    })
  }
}

/** A pad a later request starts from that has lost every escape, with
 * keepouts covering one via site the supplied copper leaves it. */
export type SealedPendingPad = {
  pcb_port_id: PcbPortId
  viaSiteKeepouts: Obstacle[]
}

/** Pads of `input.pendingRoutingAccess` that `traces` seal: they block every
 * via site the pad had and leave it no way out on its own layer. Pads on the
 * via target layer need no via and are never sealed. */
export function getSealedPendingPads(
  input: SimpleRouteJson,
  traces: Trace[],
): SealedPendingPad[] {
  const targetLayer = getCopperLayerNames(input.layerCount).at(-1)!
  const supplied = fixedCopper({ ...input, obstacles: [] })
  const routed = traces.flatMap(routeCopper)
  const requestPorts = new Set(
    input.connections.flatMap((connection) =>
      connection.pointsToConnect.map((point) => point.pcb_port_id),
    ),
  )
  const sealed: SealedPendingPad[] = []
  for (const pending of input.pendingRoutingAccess ?? []) {
    // A later request reaches its pads under its own tolerances.
    const pendingInput = applyDrcTolerances(input, pending.drcTolerances)
    const clearance =
      pendingInput.minTraceToPadEdgeClearance ??
      pendingInput.defaultObstacleMargin ??
      0.075
    const reach =
      MAX_SITE_SURFACE_LENGTH +
      (pendingInput.minViaPadDiameter ?? 0.3) / 2 +
      clearance
    const rules = JSON.stringify(
      Object.entries(pendingInput).filter(
        ([name]) => !requestCollections.has(name),
      ),
    )
    for (const connection of pending.connections)
      for (const [end, terminal] of connection.pointsToConnect.entries()) {
        const { pcb_port_id } = terminal
        const pad = input.obstacles.find(
          (o) =>
            (o as PortPad).circuitJsonMetadata?.pcb_port_id === pcb_port_id,
        )
        if (!pcb_port_id || !pad || requestPorts.has(pcb_port_id)) continue
        if (pad.layers.includes(targetLayer)) continue
        const nearbyRouted = routed.filter(
          (c) => clearanceToCopper(pad.center, pad.center, c) < reach,
        )
        if (!nearbyRouted.length) continue
        const nearbySupplied = supplied.filter(
          (c) => clearanceToCopper(pad.center, pad.center, c) < reach,
        )
        const openSites = pendingViaSites(pendingInput, rules, {
          pad,
          port: pcb_port_id,
          owners: pad.connectedTo,
        }).own.filter(
          (site) => !siteIsBlocked({ site, copper: nearbySupplied, clearance }),
        )
        if (
          !openSites.length ||
          openSites.some(
            (site) => !siteIsBlocked({ site, copper: nearbyRouted, clearance }),
          )
        )
          continue
        // Its via sites are gone: sealed unless its own layer has a way out.
        const escape = getPadEscape({
          input: {
            ...pendingInput,
            connections: [connection],
            traces: [...(input.traces ?? []), ...traces],
          },
          connection,
          end,
          viaTargetLayer: targetLayer,
        })
        if (escape !== null) continue
        sealed.push({
          pcb_port_id,
          viaSiteKeepouts: getViaSiteKeepouts(openSites[0]!),
        })
      }
  }
  return sealed
}

