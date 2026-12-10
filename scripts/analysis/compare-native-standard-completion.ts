import { createHash } from "node:crypto"
import { statSync } from "node:fs"

const board = process.env.BOARD!
const request = process.env.REQUEST!
const records = []
for (const side of ["base", "control", "head"]) {
  const results = await Bun.file(`results/${side}/results.json`).json()
  const row = results.cases[0]
  const circuit = await Bun.file(`results/${side}/${board}/circuit.json`).json()
  const copper = circuit.filter((element: { type: string }) => ["pcb_trace", "pcb_via"].includes(element.type))
  const physicalFindings = Object.entries(row.assessment.findings).filter(([name]) => !["missing_traces", "disconnected_ports", "ddr_constraints", "ddr_matching", "ddr_package_matching", "ddr_delay_matching"].includes(name)).reduce((sum, [, value]) => sum + Number(value), 0)
  const bus = Bun.resolveSync("@tscircuit/bus-lanes-solver", `${process.cwd()}/${side}-core`)
  const autorouter = Bun.resolveSync("@tscircuit/capacity-autorouter", `${process.cwd()}/${side}-core`)
  records.push({ side, board, request, status: row.status, connected: row.assessment.connectedNets, requested: row.assessment.requestedNets, seconds: row.wallMs / 1000, peakMiB: row.peakRssMb, physicalFindings, geometryErrors: row.assessment.geometryErrors, findings: row.assessment.findings, constraints: row.assessment.ddrConstraints, skew: row.assessment.ddrSkew, delays: row.assessment.ddrDelayMatching, packageMatching: row.assessment.ddrPackageMatching, errors: row.progress.errors, copperHash: createHash("sha256").update(JSON.stringify(copper)).digest("hex"), dependencies: results.dependencies, bundles: { bus: createHash("sha256").update(new Uint8Array(await Bun.file(bus).arrayBuffer())).digest("hex"), busInode: statSync(bus).ino, autorouter: createHash("sha256").update(new Uint8Array(await Bun.file(autorouter).arrayBuffer())).digest("hex") } })
}

const publicRecords=records.map(r=>({side:r.side,status:r.status,connected:r.connected,requested:r.requested,seconds:r.seconds,peakMiB:r.peakMiB,physicalFindings:r.physicalFindings,copperHash:r.copperHash,bundles:r.bundles,sourceTimingMet:r.constraints.filter(c=>c.status==="met").length,sourceTimingTotal:r.constraints.length}))
const report={variant:process.env.REFERENCE_VARIANT,records:publicRecords}
await Bun.write("results/orientation-public.json",JSON.stringify(report,null,2))
await Bun.write("results/native-completion-records.json",JSON.stringify(records,null,2))
console.log("NATIVE_REFERENCE_CONTROL:"+JSON.stringify(report))
if(records.slice(1).some(row=>row.connected!==55||row.physicalFindings!==0))throw Error("Full native completion was not repeatable within the standard Core budget")
