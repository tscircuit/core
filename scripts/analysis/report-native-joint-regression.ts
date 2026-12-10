import { createHash } from "node:crypto"
const result = await Bun.file("results/results.json").json()
const excluded = new Set(["missing_traces", "disconnected_ports", "ddr_constraints", "ddr_matching", "ddr_package_matching", "ddr_delay_matching"])
const records = []
for (const row of result.cases) {
  const circuit = await Bun.file(`results/${row.circuit}/circuit.json`).json()
  const copper = circuit.filter(element => ["pcb_trace", "pcb_via"].includes(element.type))
  const physical = Object.entries(row.assessment.findings).filter(([name]) => !excluded.has(name)).reduce((sum, [, count]) => sum + Number(count), 0)
  const record = {board:row.circuit, connected:row.assessment.connectedNets, requested:row.assessment.requestedNets, status:row.status, seconds:row.wallMs/1000, peakMiB:row.peakRssMb, physical, geometryErrors:row.assessment.geometryErrors.length, timingMet:row.assessment.ddrConstraints.filter(constraint=>constraint.status==="met").length, timingTotal:row.assessment.ddrConstraints.length, vias:row.assessment.vias, wireLengthMm:row.assessment.wireLengthMm, copperHash:createHash("sha256").update(JSON.stringify(copper)).digest("hex"), failures:row.progress.errors.map(error=>String(error).replace(/(?:source|pcb)_[A-Za-z0-9_]+/g,"ID"))}
  records.push(record)
  console.log("NATIVE_JOINT_REPAIR_ROW:"+JSON.stringify({side:process.env.SIDE,...record}))
}
const report={side:process.env.SIDE,benchmarkRevision:result.benchmarkRevision,assessmentRevision:result.assessmentRevision,fixtureHashes:result.fixtureHashes,timeoutSeconds:result.timeoutSeconds,dependencies:result.dependencies,bunVersion:result.bunVersion,records,accepted:false}
await Bun.write("public-summary.json",JSON.stringify(report,null,2))
if(records.length!==10||result.timeoutSeconds!==120)throw Error("Incomplete or changed regression collection")
if(records.some(record=>record.physical||record.geometryErrors))throw Error("Physical findings need investigation")
