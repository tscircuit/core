import type { SourceTrace } from "circuit-json"
import type { DifferentialPair } from "./DifferentialPair"
import type { Port } from "./Port/Port"
import { warnDifferentialPairTerminals } from "./warnDifferentialPairTerminals"

export const resolveDifferentialPairConnection = ({
  pair,
  property,
  traces,
}: {
  pair: DifferentialPair
  property: "positiveConnection" | "negativeConnection"
  traces: SourceTrace[]
}) => {
  const { db } = pair.root!
  const selector = pair._parsedProps[property]
  const named = traces.filter((t) => t.name === selector)
  const isPin = named.length === 0
  let ports = db.source_port.list()

  // A named trunk can share a net with termination taps.
  if (named.length === 1 && named[0].connected_source_port_ids.length === 2) {
    traces = named
    ports = ports.filter((p) =>
      named[0].connected_source_port_ids.includes(p.source_port_id),
    )
  } else if (!isPin) {
    const keys = new Set(
      named.map((t) => t.subcircuit_connectivity_map_key).filter(Boolean),
    )
    const [key] = keys
    if (!key || keys.size !== 1) return
    traces = traces.filter((t) => t.subcircuit_connectivity_map_key === key)
    ports = ports.filter((p) => p.subcircuit_connectivity_map_key === key)
  } else {
    const pin = pair
      .getSubcircuit()
      .selectOne<Port>(selector, { type: "port" })?.source_port_id
    if (!pin) return
    const key = db.source_port.get(pin)?.subcircuit_connectivity_map_key
    if (!key) return

    // externallyConnectedPins and manual PCB traces between pins on the
    // same component let either contact select the outgoing conductor.
    const externallyConnectedPins = new Set([pin])
    traces = traces.filter((trace) => {
      if (trace.subcircuit_connectivity_map_key !== key) return false
      const ids = trace.connected_source_port_ids
      if (ids.length !== 2) return true
      const [a, b] = ids
      const component = db.source_port.get(a)?.source_component_id
      if (
        !component ||
        component !== db.source_port.get(b)?.source_component_id
      )
        return true
      if (a === pin) externallyConnectedPins.add(b)
      if (b === pin) externallyConnectedPins.add(a)
      return false
    })
    const terminals = new Set(
      traces.flatMap((t) => t.connected_source_port_ids),
    )
    if (![...externallyConnectedPins].some((id) => terminals.has(id))) return
    ports = ports.filter((p) => terminals.has(p.source_port_id))
  }

  if (ports.length !== 2)
    warnDifferentialPairTerminals({ pair, property, ports, isPin })
  const traceIds = traces.map((t) => t.source_trace_id)
  // Net fragments share a polarity. Keep every fragment in the bus.
  return {
    isPin,
    traceIds,
    traceId: ports.length === 2 ? traceIds[0] : undefined,
  }
}
