import type { RoutingProblem } from "@tscircuit/capacity-autorouter"
import { traceLength, type PairPaths } from "@tscircuit/bus-lanes-solver"
import type { SimpleRouteBus } from "../SimpleRouteJson"
import { assignRoutingLayers } from "./assign-routing-layers"
import {
  gridAnchor,
  type Pin,
  type Request,
  type RequestGroup,
} from "./terminals"

type Board = RoutingProblem["board"]
type Shape = Board["obstacles"][number]

/** Preserve board-space points in mm (+X right, +Y up). Index only routing layers. */
export function getProblem({
  request,
  groups,
  allLayers,
}: {
  request: Request
  groups: RequestGroup[]
  allLayers: string[]
}): RoutingProblem {
  const { input, elements } = request
  const pours = input.obstacles.filter((o) => o.isCopperPour)
  const planes = new Set(pours.flatMap((p) => p.layers))
  const terminationLayers = new Set<string>()
  for (const group of groups) {
    const { plane } = group
    if (!plane) continue
    terminationLayers.add(plane)
    const contacts = pours.filter((p) => p.layers.includes(plane))
    if (
      !contacts.length ||
      contacts.some((p) => !p.connectedTo.includes(group.key))
    ) {
      throw Error("Plane termination does not match the pour net")
    }
  }
  const layers = allLayers.filter((l) => !planes.has(l))
  assignRoutingLayers({ groups, input, layers })
  const pads = input.obstacles.filter((o) => !o.isCopperPour)
  const byPort = new Map<Pin["id"], RequestGroup["key"]>()
  for (const group of groups) {
    for (const pin of group.pins) byPort.set(pin.id, group.key)
  }
  const obstacles: Shape[] = []
  for (const region of elements) {
    if (region.type !== "pcb_keepout" || !region.allow_traces) continue
    const pourExclusion = region.layers.some((l) => terminationLayers.has(l))
    const viaExclusion = !region.warning_only && region.layers.length > 0
    if (!pourExclusion && !viaExclusion) continue
    if (region.shape === "outline")
      throw Error("Cannot approximate a pour exclusion")
    const round = region.shape === "circle"
    obstacles.push({
      ...region.center,
      layers: region.layers,
      angle: 0,
      round,
      width: round ? region.radius * 2 : region.width,
      height: round ? region.radius * 2 : region.height,
      pourExclusion,
      viaExclusion,
    })
  }
  for (const pad of pads) {
    const angle = pad.ccwRotationDegrees ?? 0
    const swap = Math.abs(angle % 180) === 90
    obstacles.push({
      ...pad.center,
      layers: pad.layers,
      angle: angle % 90,
      width: swap ? pad.height : pad.width,
      height: swap ? pad.width : pad.height,
      round: pad.shape === "circle" || String(pad.type) === "oval",
      owner: byPort.get(pad.circuitJsonMetadata?.pcb_port_id!),
      surfacePad: Boolean(pad.circuitJsonMetadata?.pcb_smtpad_id),
      mechanicalHole: pad.isNonPlatedHole,
    })
  }
  const traceToPadClearance = input.minTraceToPadEdgeClearance!
  const clearance = Math.max(
    input.defaultObstacleMargin ?? traceToPadClearance,
    input.minViaEdgeToPadEdgeClearance ?? traceToPadClearance,
  )
  const board = {
    nets: groups,
    layers,
    layerDepths: input.layerDepths,
    outline: input.outline!,
    anchor: gridAnchor(pads),
    // Keep even diagonal steps within one clearance, at 50 µm or finer.
    pitch: Math.min(0.05, clearance / Math.SQRT2),
    clearance,
    traceToPadClearance,
    allowViaInPad: input.allowViaInPad,
    obstacles,
    viaDiameter: input.minViaPadDiameter!,
    edgeClearance: input.minBoardEdgeClearance!,
    holeClearance: input.minTraceToHoleEdgeClearance!,
  }
  return { board, timing: [], joined: [] }
}

function reserveCarrier(
  { trace, group }: { trace: PairPaths[number]; group: RequestGroup },
  problem: RoutingProblem,
): void {
  const { board, joined } = problem
  const { route } = trace
  const ends = [route[0], route[route.length - 1]]
  const ids = ends.map((p) => {
    if (p.route_type !== "wire") throw Error("Carrier has no pad contact")
    const pin = group.pins.findIndex(
      (q) =>
        q.layers.includes(p.layer) && Math.hypot(p.x - q.x, p.y - q.y) < 1e-6,
    )
    if (pin === -1) throw Error("Reserved carrier misses its pad")
    joined.push({ net: group.key, pin })
    return group.pins[pin].id
  })
  Object.assign(ends[0], { start_pcb_port_id: ids[0] })
  Object.assign(ends[1], { end_pcb_port_id: ids[1] })
  trace.connectsTo = ids
  const owner = group.key
  for (const [i, p] of route.entries()) {
    if (p.route_type === "via") {
      const d = p.via_diameter!
      board.obstacles.push({
        x: p.x,
        y: p.y,
        width: d,
        height: d,
        angle: 0,
        round: true,
        layers: board.layers,
        owner,
      })
      continue
    }
    const q = route[i - 1]
    if (q?.route_type !== "wire") continue
    if (!group.allowedLayers?.includes(p.layer) || q.layer !== p.layer)
      throw Error("Invalid carrier layer")
    const dx = q.x - p.x
    const dy = q.y - p.y
    board.obstacles.push({
      x: (q.x + p.x) / 2,
      y: (q.y + p.y) / 2,
      width: Math.hypot(dx, dy) + p.width,
      height: p.width,
      angle: (Math.atan2(dy, dx) * 180) / Math.PI,
      round: true,
      layers: [p.layer],
      owner,
    })
  }
}

type FixedCarrier = NonNullable<
  RoutingProblem["timing"][number]["fixedCarriers"]
>[number]

// A surface route or a pair with multiple layer changes has no single carrier.
function getFixedCarrier({
  route,
}: PairPaths[number]): FixedCarrier | undefined {
  const vias = route.filter((point) => point.route_type === "via")
  if (vias.length !== 2) return
  const [entry, exit] = vias
  if (entry.to_layer !== exit.from_layer || entry.from_layer !== exit.to_layer)
    return

  const start = route[0]
  const end = route[route.length - 1]
  return {
    layer: entry.to_layer,
    start: { x: start.x, y: start.y },
    end: { x: end.x, y: end.y },
  }
}

// A lengthMatchTo reference shares the skew limit. Absolute bounds apply
// only to members of the bus that declares them.
function* timingBuses(buses: SimpleRouteBus[]): Generator<SimpleRouteBus> {
  for (const bus of buses) {
    const bounded = bus.minLength !== undefined || bus.maxLength !== undefined
    if (!bounded || !bus.lengthMatchToConnectionNames?.length) {
      yield bus
      continue
    }
    yield { ...bus, lengthMatchToConnectionNames: undefined }
    yield { ...bus, minLength: undefined, maxLength: undefined }
  }
}

export function withCarriers({
  base,
  paths,
  groups,
  request,
}: {
  base: RoutingProblem
  paths: PairPaths
  groups: RequestGroup[]
  request: Request
}): RoutingProblem {
  const problem: RoutingProblem = {
    board: { ...base.board, obstacles: base.board.obstacles.slice() },
    timing: [],
    joined: [],
  }
  const byName = new Map(
    groups.flatMap((g) =>
      g.requests.map((r) => [r.connection.name, g] as const),
    ),
  )
  for (const trace of paths) {
    const group = byName.get(trace.connection_name)
    if (!group) throw Error("Unrequested carrier")
    reserveCarrier({ trace, group }, problem)
  }
  const fixed = new Map(paths.map((trace) => [trace.connection_name, trace]))
  for (const bus of timingBuses(request.input.buses ?? [])) {
    if (bus.maxLengthSkew === undefined) continue
    const names = new Set([
      ...bus.connectionNames,
      ...(bus.lengthMatchToConnectionNames ?? []),
    ])
    const fixedLengths = []
    const fixedCarriers = []
    const members = []
    for (const name of names) {
      const group = byName.get(name)
      if (!group)
        throw Error("Length reference is missing from the routing plan")
      const trace = fixed.get(name)
      if (!trace) {
        members.push(group.key)
        continue
      }
      fixedLengths.push(traceLength(request.input, trace))
      const carrier = getFixedCarrier(trace)
      if (carrier) fixedCarriers.push(carrier)
    }
    problem.timing.push({
      skew: bus.maxLengthSkew,
      minLength: bus.minLength,
      maxLength: bus.maxLength,
      members,
      fixedLengths,
      fixedCarriers,
    })
  }
  return problem
}
