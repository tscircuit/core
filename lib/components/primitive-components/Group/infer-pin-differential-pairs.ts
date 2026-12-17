import type { SourceTrace } from "circuit-json"
import type { Group } from "./Group"

export function inferPinDifferentialPairs(group: Group<any>) {
  const { db } = group.root!
  const subcircuit_id = group.subcircuit_id!
  const pairs = new Map<
    string,
    {
      componentId: string
      name: string
      positive: Set<string>
      negative: Set<string>
    }
  >()
  const conductors = new Map<string, SourceTrace[]>()
  for (const trace of db.source_trace.list()) {
    const key = trace.subcircuit_connectivity_map_key
    if (!key || trace.subcircuit_id !== subcircuit_id) continue
    if (!conductors.has(key)) conductors.set(key, [])
    conductors.get(key)!.push(trace)
    for (const id of trace.connected_source_port_ids) {
      const port = db.source_port.get(id)
      const pair = port?.differential_pair
      const componentId = port?.source_component_id
      if (!componentId || !pair) continue
      const instance = JSON.stringify([componentId, pair.name])
      if (!pairs.has(instance))
        pairs.set(instance, {
          componentId,
          name: pair.name,
          positive: new Set(),
          negative: new Set(),
        })
      pairs.get(instance)![pair.polarity].add(key)
    }
  }

  // An explicit declaration or a matching pair on the other end owns both conductors.
  const claimed = new Set(
    db.source_bus
      .list()
      .filter((bus) => bus.differential_pair)
      .flatMap((bus) =>
        bus.source_trace_ids.map(
          (id) => db.source_trace.get(id)?.subcircuit_connectivity_map_key,
        ),
      ),
  )
  for (const { componentId, name, positive, negative } of pairs.values()) {
    if ([...positive, ...negative].some((key) => claimed.has(key))) continue
    const resolve = (keys: Set<string>, polarity: "positive" | "negative") => {
      const members: SourceTrace[] = []
      let crossed = false
      for (const key of keys) {
        for (const trace of conductors.get(key)!) {
          const ports = trace.connected_source_port_ids.map((id) =>
            db.source_port.get(id),
          )
          if (
            ports.some(
              (port) =>
                port?.differential_pair &&
                port.differential_pair.polarity !== polarity,
            )
          )
            crossed = true
          // A tie on either component needs copper but contributes no paired length.
          if (
            ports.length === 2 &&
            ports[0]?.source_component_id === ports[1]?.source_component_id
          )
            continue
          members.push(trace)
        }
      }
      const terminals = new Set(
        members.flatMap((trace) => trace.connected_source_port_ids),
      )
      const external = [...terminals].some(
        (id) => db.source_port.get(id)?.source_component_id !== componentId,
      )
      return { members, external, valid: !crossed && terminals.size === 2 }
    }
    const p = resolve(positive, "positive")
    const n = resolve(negative, "negative")
    if (!p.external || !n.external) continue
    const label = `${db.source_component.get(componentId)?.name ?? "unnamed component"}.${name}`
    if (!p.valid || !n.valid) {
      db.source_property_ignored_warning.insert({
        source_component_id: componentId,
        property_name: "differentialPair",
        error_type: "source_property_ignored_warning",
        subcircuit_id,
        message: `Cannot infer differential pair ${label}. Expected one external destination per polarity with matching pin polarity. Declare the intended traces explicitly.`,
      })
      continue
    }
    db.source_bus.insert({
      name: label,
      subcircuit_id,
      max_length_skew: 0.1,
      source_trace_ids: [...p.members, ...n.members].map(
        (t) => t.source_trace_id,
      ),
      differential_pair: {
        positive_source_trace_id: p.members[0]!.source_trace_id,
        negative_source_trace_id: n.members[0]!.source_trace_id,
      },
    })
    for (const key of [...positive, ...negative]) claimed.add(key)
  }
}
