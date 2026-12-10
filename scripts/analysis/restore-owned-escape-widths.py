from pathlib import Path
p=Path('head-bus/lib/repair-bus-dogbones.ts');s=p.read_text()
start=s.index('  return traces.map((trace) => ({',s.index('export function ownedSignalEscapes('));end=s.index('\n}',start)
s=s[:start]+'''  const escapes = structuredClone(traces) as Trace[]
  for (const escape of escapes) {
    const connection = native.connections.find(
      (connection) => connection.name === escape.connection_name,
    )
    if (!connection) throw Error("Generated escape has no requested connection")
    escape.source_trace_id = connection.source_trace_id ?? connection.name
    const width = signalWidth(native, connection)
    for (const point of escape.route) {
      if (point.route_type === "wire") point.width = width
    }
  }
  return escapes'''+s[end:]
p.write_text(s)
p=Path('head-bus/lib/bus-lanes-pipeline-solver.ts');s=p.read_text()
s=s.replace('import type { RepairedBusDogbones } from "./repair-bus-dogbones"','import { ownedSignalEscapes, type RepairedBusDogbones } from "./repair-bus-dogbones"')
a=s.index('    this.escapes = result.traces.map((t) => ({');b=s.index('\n    const usedNativeFallback',a)
s=s[:a]+'    this.escapes = ownedSignalEscapes(this.routingInput, result.traces)\n'+s[b:]
p.write_text(s)
