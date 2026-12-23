import type { Trace } from "@tscircuit/bus-lanes-solver"
import type { SrjConnectionName } from "../SimpleRouteJson"
import type { RoutingGrid } from "@tscircuit/capacity-autorouter"
import type { Request, RequestGroup, Pin } from "./terminals"

type RoutedBranch = Trace & { connection_name: SrjConnectionName }
type Point = { x: number; y: number; layer: string }

function touches({
  pin,
  p,
  pitch,
}: {
  pin: Pin
  p: Point
  pitch: number
}): boolean {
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

// The rounded grid endpoint may overshoot the pad center. Shorten a
// straight run only if the center is already on it. A barrel stays put.
function canEndAtPin({
  pin,
  endpoint,
  neighbor,
}: {
  pin: Pin
  endpoint: Point
  neighbor?: Point
}): boolean {
  if (!neighbor || neighbor.layer !== endpoint.layer) return false
  const dx = neighbor.x - endpoint.x
  const dy = neighbor.y - endpoint.y
  const run = Math.hypot(dx, dy)
  const x = pin.x - endpoint.x
  const y = pin.y - endpoint.y
  if (Math.hypot(x, y) <= 1e-6 + 1e-12) return true
  if (run === 0 || Math.abs(dx * y - dy * x) > 1e-8 * run) return false
  const along = dx * x + dy * y
  return along > 0 && along < run * run
}

// From a layer-major grid index to a board-space point in millimetres
// (+X right, +Y up, origin at the board center).
function boardPoint({
  cell,
  grid,
  drill = false,
}: {
  cell: GridCell
  grid: RoutingGrid
  drill?: boolean
}): Point {
  const { x, y } = drill ? grid.drillPoint(cell) : grid.point(cell)
  return {
    x: Number(x.toFixed(6)),
    y: Number(y.toFixed(6)),
    layer: grid.board.layers[Math.floor(cell / grid.area)]!,
  }
}

// Keep the lattice centreline up to the barrel. The short connection
// from a lattice site to the actual drill is inside the via annulus.
function branchPoints({
  grid,
  cells,
  drop,
}: { grid: RoutingGrid; cells: GridCell[]; drop: boolean }): Point[] {
  const points: Point[] = []
  for (const [i, cell] of cells.entries()) {
    const prev = cells[i - 1]
    const next = cells[i + 1]
    const entry = prev !== undefined && Math.abs(prev - cell) >= grid.area
    const exit = next === undefined ? drop : Math.abs(next - cell) >= grid.area
    if (prev !== undefined && next !== undefined && cell - prev === next - cell)
      continue
    const point = boardPoint({ cell, grid })
    if (!entry && !exit) {
      points.push(point)
      continue
    }
    const center = boardPoint({ cell, grid, drill: true })
    if (point.x === center.x && point.y === center.y) {
      points.push(point)
      continue
    }
    if (exit && prev !== undefined) points.push(point)
    points.push(center)
    if (entry && next !== undefined) points.push(point)
  }
  return points
}

export function exportBranches({
  grid,
  request,
  groups,
  allLayers,
}: {
  grid: RoutingGrid
  request: Request
  groups: RequestGroup[]
  allLayers: string[]
}): RoutedBranch[][] {
  const { pitch } = grid
  const { input } = request
  const stages: RoutedBranch[][] = request.phases.map(() => [])
  for (const [j, { owner, pinIndex, drop, cells }] of splitAtTerminals(
    grid,
  ).entries()) {
    const group = groups[owner - 1]!
    const pin = group.pins[pinIndex]!
    const points = branchPoints({ grid, cells, drop })
    const first = points[0]!
    const last = points.at(-1)!
    if (!touches({ pin, p: first, pitch }))
      throw Error("Branch begins off its own pad")
    const end = drop
      ? undefined
      : group.pins.find((p) => touches({ pin: p, p: last, pitch }))
    if (drop) points.push({ ...last, layer: group.plane! })
    if (canEndAtPin({ pin, endpoint: first, neighbor: points[1] })) {
      first.x = pin.x
      first.y = pin.y
    } else if (Math.hypot(pin.x - first.x, pin.y - first.y) > 1e-6) {
      points.unshift({ x: pin.x, y: pin.y, layer: first.layer })
    }
    if (
      end &&
      canEndAtPin({ pin: end, endpoint: last, neighbor: points.at(-2) })
    ) {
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
      RoutedBranch["route"][number] & {
        start_pcb_port_id?: Pin["id"]
        end_pcb_port_id?: Pin["id"]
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
