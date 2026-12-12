import { readFileSync, writeFileSync } from "node:fs"
import { pairCouplingReports } from "../../../measurement/lib/pair-coupling.ts"

const control = JSON.parse(readFileSync("../results/control.json", "utf8"))
const root = `../results/${control.circuit}`
const circuit = JSON.parse(readFileSync(`${root}/circuit.json`, "utf8"))
const input = JSON.parse(readFileSync(`${root}/phase-1-start.srj.json`, "utf8"))
const parent = new Map<string, string>()
function find(name: string): string {
  const previous = parent.get(name)
  if (!previous) { parent.set(name, name); return name }
  if (previous === name) return name
  const canonical = find(previous)
  parent.set(name, canonical)
  return canonical
}
for (const trace of circuit.filter((element) => element.type === "source_trace")) {
  const canonical = find(trace.source_trace_id)
  for (const member of [...trace.connected_source_port_ids ?? [], ...trace.connected_source_net_ids ?? []]) {
    const other = find(member)
    if (other !== canonical) parent.set(other, canonical)
  }
}
const leg = new Map<string, string>()
for (const pair of input.differentialPairs ?? []) for (const name of pair.connectionNames) {
  const connection = input.connections.find((entry) => entry.name === name)
  const canonical = find(connection?.source_trace_id ?? name)
  if (leg.has(canonical)) throw Error("Pair legs unexpectedly share one electrical net")
  leg.set(canonical, name)
}
const traces = circuit.filter((element) => element.type === "pcb_trace")
const aliases = traces.map((trace) => {
  const name = leg.get(find(trace.source_trace_id ?? trace.connection_name ?? ""))
  return name ? {...trace, source_trace_id: name, connection_name: name} : trace
})
input.differentialPairs = (input.differentialPairs ?? []).map((pair) => ({...pair, traceGap: pair.traceGap ?? input.minTraceToPadEdgeClearance ?? 0.075, maxUncoupledLength: pair.maxUncoupledLength ?? 7.5}))
const measure = (copper) => pairCouplingReports(input, copper).map((pair, index) => ({pair: index, matched: pair.matched, totalMm: pair.conductors.map((entry) => entry.totalLengthMm), uncoupledMm: pair.conductors.map((entry) => entry.uncoupledLengthMm)}))
const result = {circuit: control.circuit, coreHash: control.coreBundleHash, diagnosticOnly: true, selectedPaths: measure(traces), includingSameNetBranches: measure(aliases)}
writeFileSync("../results/conductor-audit.json", JSON.stringify(result, null, 2))
console.log("COMPLETE_CONDUCTOR_AUDIT:" + JSON.stringify(result))
