import { readFileSync, writeFileSync, statSync } from "node:fs"
import { createHash } from "node:crypto"
import { gzipSync } from "node:zlib"
import { resolve } from "node:path"
import { pairCouplingReports } from "../../../measurement/lib/pair-coupling.ts"

const circuitId = process.env.CIRCUIT!
const request = process.env.REQUEST!
const sha = (bytes): string => createHash("sha256").update(bytes).digest("hex")
const measured = ["base", "head"].map((side) => {
  const root = `../results/${side}`
  const row = JSON.parse(readFileSync(`${root}/public.json`, "utf8"))
  const input = JSON.parse(readFileSync(`${root}/${circuitId}/phase-1-start.srj.json`, "utf8"))
  const circuit = JSON.parse(readFileSync(`${root}/${circuitId}/circuit.json`, "utf8"))
  const coupling = pairCouplingReports(input, circuit.filter((entry) => entry.type === "pcb_trace")).map((pair) => ({matched: pair.matched, uncoupledMm: pair.conductors.map((leg) => leg.uncoupledLengthMm)}))
  const hard = row.constraints.filter((entry) => (entry.severity ?? "error") === "error")
  const parent = new Map<string, string>()
  function find(name: string): string {
    const previous = parent.get(name)
    if (!previous) { parent.set(name, name); return name }
    if (previous === name) return name
    const canonical = find(previous)
    parent.set(name, canonical)
    return canonical
  }
  for (const trace of circuit.filter(element => element.type === "source_trace")) {
    const canonical = find(trace.source_trace_id)
    for (const member of [...trace.connected_source_port_ids ?? [], ...trace.connected_source_net_ids ?? []]) {
      const other = find(member)
      if (other !== canonical) parent.set(other, canonical)
    }
  }
  const leg = new Map<string, string>()
  for (const pair of input.differentialPairs ?? []) for (const name of pair.connectionNames) {
    const connection = input.connections.find(entry => entry.name === name)
    const canonical = find(connection?.source_trace_id ?? name)
    if (leg.has(canonical)) throw Error("Pair legs unexpectedly share one electrical net")
    leg.set(canonical, name)
  }
  const aliases = circuit.filter(element => element.type === "pcb_trace").map(trace => {
    const name = leg.get(find(trace.source_trace_id ?? trace.connection_name ?? ""))
    return name ? {...trace, source_trace_id: name, connection_name: name} : trace
  })
  const fullNetCoupling = pairCouplingReports(input, aliases).map(pair => ({matched: pair.matched, uncoupledMm: pair.conductors.map(leg => leg.uncoupledLengthMm)}))
  return {...row, side, request, phaseInputHash: sha(JSON.stringify(input)), hardMet: hard.filter((entry) => entry.status === "met").length, hardTotal: hard.length, coupling, fullNetCoupling}
})
for (const side of process.env.MODE === "published" ? [] : ["base", "head"]) {
  const proof = JSON.parse(readFileSync(`../packages/${side}/proof.json`, "utf8"))
  for (const [name, expected] of [["@tscircuit/core", proof.coreHash], ["@tscircuit/bus-lanes-solver", proof.busHash], ["@tscircuit/fanout-solver", proof.fanoutHash]]) {
    const entry = Bun.resolveSync(name, resolve(`.runtime/${side}`))
    if (sha(readFileSync(entry)) !== expected) throw Error("Installed runtime differs from source-build proof: " + side + ":" + name)
  }
}
const [base, head] = measured
for (const name of ["@tscircuit/core", "@tscircuit/bus-lanes-solver"]) {
  const paths = ["base", "head"].map((side) => Bun.resolveSync(name, resolve(`.runtime/${side}`)))
  const entries = paths.map((path) => statSync(path))
  if (entries[0].dev === entries[1].dev && entries[0].ino === entries[1].ino) throw Error("Writable runtime files are shared between controls")
}
writeFileSync("../results/comparison.json", JSON.stringify(measured, null, 2))
console.log("SOURCE_BUILT_CORE_COMPARISON:" + JSON.stringify(measured))
if (base.userTsxHash !== head.userTsxHash || base.fixtureHash !== head.fixtureHash || base.phaseInputHash !== head.phaseInputHash) throw Error("Base/head routing inputs differ")
if (head.connected < base.connected || head.physicalFindings > base.physicalFindings || head.geometryErrors > base.geometryErrors) throw Error("Connectivity or physical regression")
for (const prior of base.constraints.filter((entry) => entry.status === "met" && (entry.severity ?? "error") === "error"))
  if (head.constraints.find((entry) => entry.name === prior.name)?.status !== "met") throw Error("Timing regression: " + prior.name)
if (request === "complete" && (head.status !== "passed" || head.connected !== 50 || head.hardMet !== 9 || head.physicalFindings !== 0 || head.coupling.length !== 3 || head.coupling.some((pair) => !pair.matched))) throw Error("Complete iCEPi goal not met")
if (process.env.MODE === "source" && circuitId === "h616") {
  if (head.connected !== 53 || head.physicalFindings !== 0) throw Error("H616 completion goal not met")
  for (const name of ["ADDR_LEN", "L_BYTE_LANE_LEN", "H_BYTE_LANE_LEN"]) {
    const result = head.constraints.find((entry) => entry.name === name)
    const lengths = Object.values(result.lengthsMm)
    if (lengths.some((length) => length === null) || Math.max(...lengths) - Math.min(...lengths) > result.maxLengthSkew + 1e-6) throw Error("Declared range not met: " + name)
  }
}
if (["icepi", "h616"].includes(circuitId)) {
  for (const row of measured) {
    if (row.status !== "passed" || row.connected !== row.requested || row.physicalFindings !== 0) continue
    if (row.side !== "head") continue
    const circuit = JSON.parse(readFileSync(`../results/${row.side}/${circuitId}/circuit.json`, "utf8"))
    const { convertCircuitJsonToPcbSvg } = await import(Bun.resolveSync("circuit-to-svg", resolve(".runtime/head")))
    const svg = convertCircuitJsonToPcbSvg(circuit, {width: 1400, height: 1000})
    writeFileSync(`../results/${row.side}/accepted-board.svg`, svg)
    console.log("ACCEPTED_BOARD_SVG:" + JSON.stringify({side: row.side, request, sha256: sha(svg), gzipBase64: gzipSync(Buffer.from(svg)).toString("base64")}))
  }
}
