import type { AnyCircuitElement } from "circuit-json"
import type { SimpleRouteJson } from "../SimpleRouteJson"

type Connection = SimpleRouteJson["connections"][number]
type Obstacle = SimpleRouteJson["obstacles"][number]
type SourcePortId = string
type PortId = string
type NetKey = string
export type Request = {
  input: SimpleRouteJson
  phases: { srj: SimpleRouteJson }[]
  elements: AnyCircuitElement[]
}
export type Pin = { x: number; y: number; layers: string[]; id: PortId }
export type RequestGroup = {
  key: NetKey
  pins: Pin[]
  requests: { stage: number; connection: Connection }[]
  plane?: string
  width: number
}

export function collectRequests({
  input,
  phases,
  elements,
}: Request): RequestGroup[] {
  const portKeys = new Map<PortId, NetKey>()
  const keys = new Map<SourcePortId, NetKey>()
  const result = new Map<NetKey, RequestGroup>()
  for (const part of elements) {
    if (part.type === "source_port" && part.subcircuit_connectivity_map_key)
      keys.set(part.source_port_id, part.subcircuit_connectivity_map_key)
  }
  for (const part of elements) {
    if (part.type !== "pcb_port") continue
    const key = keys.get(part.source_port_id)
    if (key) portKeys.set(part.pcb_port_id, key)
  }
  const ports = elements.filter((t) => t.type === "pcb_port")
  const bySource = Map.groupBy(ports, (p) => p.source_port_id)
  const aliases = elements.filter(
    (t) => t.type === "source_component_internal_connection",
  )
  const planes = new Map<Connection["name"], string>()
  for (const bus of input.buses ?? []) {
    if (bus.termination?.type !== "plane") continue
    for (const name of bus.connectionNames)
      planes.set(name, bus.termination.layer)
  }
  const selected = new Set<PortId>()
  const included = new Set<Connection["name"]>()
  for (const [stage, phase] of phases.entries()) {
    for (const connection of phase.srj.connections) {
      if (included.has(connection.name)) continue
      included.add(connection.name)
      const ids = connection.pointsToConnect.map((p) => p.pcb_port_id)
      const key = portKeys.get(ids[0]!)
      if (!key || !ids.every((id) => id && portKeys.get(id) === key))
        throw Error("Inconsistent physical request " + connection.name)
      for (const id of ids) selected.add(id!)
      const width =
        connection.nominalTraceWidth ?? connection.width ?? input.minTraceWidth
      const group: RequestGroup = result.get(key) ?? {
        key,
        requests: [],
        width,
        pins: [],
      }
      if (width !== group.width) throw Error("Mixed widths within a net")
      group.requests.push({ stage, connection })
      group.plane ??= planes.get(connection.name)
      result.set(key, group)
    }
  }

  for (const alias of aliases) {
    const contacts = alias.source_port_ids.flatMap(
      (id) => bySource.get(id) ?? [],
    )
    const active = new Set(
      contacts
        .map((t) => portKeys.get(t.pcb_port_id))
        .filter((k) => k && result.has(k)),
    )
    if (active.size > 1)
      throw Error("Different requests share an internal connection")
    const key = [...active][0]
    if (!key) continue
    const plane = result.get(key)?.plane
    const requested = contacts.some(
      (p) =>
        selected.has(p.pcb_port_id) ||
        p.layers.some((layer) => layer === plane),
    )
    if (!requested) continue
    for (const contact of contacts) {
      selected.add(contact.pcb_port_id)
      portKeys.set(contact.pcb_port_id, key)
    }
  }
  // Several copper pads may share one logical pin. The pieces approximating
  // one pad are a single terminal, but distinct pads must each be connected.
  type PadId = string
  const pads = new Map<PortId, Map<PadId, Obstacle>>()
  for (const pad of input.obstacles) {
    const { pcb_smtpad_id, pcb_port_id } = pad.circuitJsonMetadata ?? {}
    if (!pcb_smtpad_id || !pcb_port_id) continue
    let parts = pads.get(pcb_port_id)
    if (!parts) {
      parts = new Map()
      pads.set(pcb_port_id, parts)
    }
    const prev = parts.get(pcb_smtpad_id)
    if (!prev || prev.width * prev.height < pad.width * pad.height)
      parts.set(pcb_smtpad_id, pad)
  }
  for (const port of ports) {
    const id = port.pcb_port_id
    const group = result.get(portKeys.get(id)!)
    if (!group) continue
    // Plated contacts already touching a requested plane act as tree
    // destinations. Never infer another trace from a shared net name.
    const onPlane = port.layers.some((layer) => layer === group.plane)
    if (!selected.has(id) && !onPlane) continue
    const parts = pads.get(id)
    if (parts && parts.size > 1) {
      for (const part of parts.values())
        group.pins.push({ ...part.center, id, layers: part.layers })
    } else {
      group.pins.push({ x: port.x, y: port.y, id, layers: port.layers })
    }
  }
  const spans = new Map(
    [...result.values()].map((group) => [group, span(group)]),
  )
  return [...result.values()].sort(
    (a, b) =>
      Number(!!b.plane) - Number(!!a.plane) ||
      b.pins.length - a.pins.length ||
      spans.get(a)! - spans.get(b)!,
  )
}

function span(group: RequestGroup): number {
  const xs = group.pins.map((pin) => pin.x)
  const ys = group.pins.map((pin) => pin.y)
  return Math.hypot(
    Math.max(...xs) - Math.min(...xs),
    Math.max(...ys) - Math.min(...ys),
  )
}

export function gridAnchor(obstacles: Obstacle[]): Obstacle["center"] {
  const circles = obstacles.filter((o) => o.shape === "circle")
  const families = Map.groupBy(circles, (o) => o.width)
  const dense = [...families.values()].sort((a, b) => b.length - a.length)[0]
  return dense?.[0]?.center ?? obstacles[0]!.center
}
