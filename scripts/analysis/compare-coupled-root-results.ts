import { createHash } from "node:crypto"
import { statSync } from "node:fs"

const board = process.env.BOARD!
const request = process.env.REQUEST!
const records = []
for (const side of ["base", "head"]) {
  const results = await Bun.file(`results/${side}/results.json`).json()
  const row = results.cases[0]
  const circuit = await Bun.file(`results/${side}/${board}/circuit.json`).json()
  const copper = circuit.filter((element: { type: string }) => ["pcb_trace", "pcb_via"].includes(element.type))
  const physicalFindings = Object.entries(row.assessment.findings).filter(([name]) => !["missing_traces", "disconnected_ports", "ddr_constraints", "ddr_matching", "ddr_package_matching", "ddr_delay_matching"].includes(name)).reduce((sum, [, value]) => sum + Number(value), 0)
  const bus = Bun.resolveSync("@tscircuit/bus-lanes-solver", `${process.cwd()}/${side}-core`)
  const autorouter = Bun.resolveSync("@tscircuit/capacity-autorouter", `${process.cwd()}/${side}-core`)
  records.push({ side, board, request, status: row.status, connected: row.assessment.connectedNets, requested: row.assessment.requestedNets, seconds: row.wallMs / 1000, peakMiB: row.peakRssMb, physicalFindings, geometryErrors: row.assessment.geometryErrors, findings: row.assessment.findings, constraints: row.assessment.ddrConstraints, skew: row.assessment.ddrSkew, delays: row.assessment.ddrDelayMatching, packageMatching: row.assessment.ddrPackageMatching, errors: row.progress.errors, copperHash: createHash("sha256").update(JSON.stringify(copper)).digest("hex"), dependencies: results.dependencies, bundles: { bus: createHash("sha256").update(new Uint8Array(await Bun.file(bus).arrayBuffer())).digest("hex"), busInode: statSync(bus).ino, autorouter: createHash("sha256").update(new Uint8Array(await Bun.file(autorouter).arrayBuffer())).digest("hex") } })
}
const [base, head] = records
const regressions = []
if (head.connected < base.connected) regressions.push("Connected signals decreased")
if (head.physicalFindings > base.physicalFindings || head.geometryErrors.length > base.geometryErrors.length) regressions.push("Physical findings increased")
if (request === "unchanged") {
  for (const before of base.constraints ?? []) {
    const after = head.constraints.find((constraint: {name: string}) => constraint.name === before.name)
    if (before.status === "met" && after?.status !== "met") regressions.push(`Source timing regressed: ${before.name}`)
  }
}
if (request === "coupled" && head.connected !== 50) regressions.push("Coupled OrangeCrab did not connect all 50 signals")
const record = { board, request, records, regressions }
await Bun.write("results/comparison.json", JSON.stringify(record, null, 2))
console.log("COUPLED_ROOT_COMPARISON:" + JSON.stringify(record))
if (regressions.length) throw Error(regressions.join("; "))
