import type { Trace } from "@tscircuit/bus-lanes-solver"
import type { RoutingGrid } from "@tscircuit/capacity-autorouter"
import type { Request, RequestGroup, Pin } from "./terminals"
type SimplifiedPcbTrace = Trace & { connection_name: string }
type Point = { x: number; y: number; layer: string }

function touches({
  pin,
  p,
  pitch,
}: { pin: Pin; p: Point; pitch: number }): boolean {
  return (
    pin.layers.includes(p.layer) &&
    Math.hypot(p.x - pin.x, p.y - pin.y) <= pitch / Math.SQRT2 + 1e-6
  )
}

function incident(
  request: RequestGroup["requests"][number],
  id?: Pin["id"],
): boolean {
  return (
    id !== undefined &&
    request.connection.pointsToConnect.some((point) => point.pcb_port_id === id)
  )
}

// Keep explicit bus paths on their original request. A resistor tap may
// instead start on an existing path anywhere on the same electrical net.
function findRequest(
  group: RequestGroup,
  { start, end }: { start: Pin["id"]; end?: Pin["id"] },
): RequestGroup["requests"][number] {
  const complete = group.requests.find(
    (r) => incident(r, start) && incident(r, end),
  )
  if (complete) return complete
  const tap = group.requests.find(
    (r) =>
      !r.connection.source_trace_id && (incident(r, start) || incident(r, end)),
  )
  if (tap) return tap
  return group.requests.find((r) => incident(r, start)) ?? group.requests[0]!
}

type NetIndex = number
type GridCell = number
type PinIndex = number
type Branch = {
  owner: number
  pinIndex: number
  drop: boolean
  cells: number[]
}

// A one-cell branch means the growing tree reached a terminal before we
// asked to route it. Split the through wire at that terminal so Core can
// see both connections, even when the contact lies on a straight run.
function splitAtTerminals(grid: RoutingGrid): Branch[] {
  const branches: Branch[] = []
  const contacts = new Map<NetIndex, Map<GridCell, PinIndex>>()
  for (const net of grid.nets.values()) {
    const owner = net.id
    const pins = new Map<GridCell, PinIndex>()
    for (const { pin, path, planeDrop } of net.routes) {
      if (planeDrop || path.length > 1) {
        branches.push({ owner, pinIndex: pin, drop: planeDrop, cells: path })
      } else {
        pins.set(path[0], pin)
      }
    }
    if (pins.size) contacts.set(owner, pins)
  }
  return branches.flatMap((branch) => {
    const pins = contacts.get(branch.owner)
    if (!pins) return [branch]
    const result: Branch[] = []
    let start = 0
    let pinIndex = branch.pinIndex
    for (let i = 1; i < branch.cells.length - 1; i++) {
      const contact = pins.get(branch.cells[i])
      if (contact === undefined) continue
      result.push({
        owner: branch.owner,
        pinIndex,
        drop: false,
        cells: branch.cells.slice(start, i + 1),
      })
      start = i
      pinIndex = contact
    }
    result.push({ ...branch, pinIndex, cells: branch.cells.slice(start) })
    return result
  })
}

function onGrid(pin: Pin, point: Point): boolean {
  return Math.hypot(pin.x - point.x, pin.y - point.y) <= 1e-6 + 1e-12
}

// From a layer-major grid index to a board-space point in millimetres
// (+X right, +Y up, origin at the board center).
function boardPoint(
  cell: number,
  grid: {
    ox: number
    oy: number
    pitch: number
    columns: number
    area: number
    layers: string[]
  },
): Point {
  const { ox, oy, pitch, columns, area, layers } = grid
  return {
    x: Number((ox + pitch * (cell % columns)).toFixed(6)),
    y: Number((oy + pitch * Math.floor((cell % area) / columns)).toFixed(6)),
    layer: layers[Math.floor(cell / area)]!,
  }
}

export function exportBranches({
  grid: routingGrid,
  request,
  groups,
  allLayers,
}: {
  grid: RoutingGrid
  request: Request
  groups: RequestGroup[]
  allLayers: string[]
}): SimplifiedPcbTrace[][] {
  const { ox, oy, columns, area, pitch, board } = routingGrid
  const grid = { ox, oy, columns, area, layers: board.layers, pitch }
  const { input } = request
  const stages: SimplifiedPcbTrace[][] = request.phases.map(() => [])
  for (const [j, { owner, pinIndex, drop, cells }] of splitAtTerminals(
    routingGrid,
  ).entries()) {
    const group = groups[owner - 1]!
    const pin = group.pins[pinIndex]!
    const points = cells
      .filter(
        (v, i) =>
          i === 0 ||
          i === cells.length - 1 ||
          v - cells[i - 1] !== cells[i + 1] - v,
      )
      .map((cell) => boardPoint(cell, grid))
    const first = points[0]!
    const last = points.at(-1)!
    if (!touches({ pin, p: first, pitch }))
      throw Error("Branch begins off its own pad")
    const end = drop
      ? undefined
      : group.pins.find((p) => touches({ pin: p, p: last, pitch }))
    if (drop) points.push({ ...last, layer: group.plane! })
    // Avoid a one-nanometre dogleg from rounding the grid to six decimals.
    // A drill must stay coaxial. Only snap a wire with a planar neighbor.
    if (points[1]?.layer === first.layer && onGrid(pin, first)) {
      first.x = pin.x
      first.y = pin.y
    } else if (Math.hypot(pin.x - first.x, pin.y - first.y) > 1e-6) {
      points.unshift({ x: pin.x, y: pin.y, layer: first.layer })
    }
    if (end && points.at(-2)?.layer === last.layer && onGrid(end, last)) {
      last.x = end.x
      last.y = end.y
    } else if (end && Math.hypot(end.x - last.x, end.y - last.y) > 1e-6) {
      points.push({ x: end.x, y: end.y, layer: last.layer })
    }
    const { connection, stage } = findRequest(group, {
      start: pin.id,
      end: end?.id,
    })
    const route: Array<
      SimplifiedPcbTrace["route"][number] & {
        start_pcb_port_id?: string
        end_pcb_port_id?: string
      }
    > = []
    for (const [index, p] of points.entries()) {
      const prev = points[index - 1]
      if (prev && p.layer !== prev.layer) {
        if (prev.x !== p.x || prev.y !== p.y)
          throw Error("A via cannot move in XY")
        route.push({
          route_type: "via",
          x: p.x,
          y: p.y,
          from_layer: prev.layer,
          to_layer: p.layer,
          layers: allLayers,
          via_diameter: input.minViaPadDiameter,
          via_hole_diameter: input.minViaHoleDiameter,
        })
      }
      route.push({
        route_type: "wire",
        ...p,
        width: group.width,
        start_pcb_port_id: index === 0 ? pin.id : undefined,
        end_pcb_port_id: index === points.length - 1 ? end?.id : undefined,
      })
    }
    stages[stage].push({
      type: "pcb_trace",
      pcb_trace_id: "branch_" + j,
      connection_name: connection.name,
      source_trace_id: connection.source_trace_id,
      connectsTo: end ? [pin.id, end.id] : [pin.id],
      route,
    })
  }
  return stages
}
