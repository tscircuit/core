import { createHash } from "node:crypto"
import { readdirSync } from "node:fs"

const folders = readdirSync("captures").filter(name => name.startsWith("coupled-root-"))
if (folders.length !== 11) throw Error("Require all ten unchanged boards plus the explicit paired request")
const all = []
for (const folder of folders) {
  const request = folder.endsWith("-coupled") ? "coupled" : "unchanged"
  const board = folder.slice("coupled-root-".length, -request.length - 1)
  const records = []
  for (const side of ["base", "head"]) {
    const withRoot = `captures/${folder}/results/${side}`
    const withoutRoot = `captures/${folder}/${side}`
    const root = await Bun.file(`${withRoot}/results.json`).exists() ? withRoot : withoutRoot
    const results = await Bun.file(`${root}/results.json`).json()
    const row = results.cases[0]
    const circuit = await Bun.file(`${root}/${board}/circuit.json`).json()
    const copper = circuit.filter((element: { type: string }) => ["pcb_trace", "pcb_via"].includes(element.type))
    const physicalFindings = Object.entries(row.assessment.findings).filter(([name]) => !["missing_traces", "disconnected_ports", "ddr_constraints", "ddr_matching", "ddr_package_matching", "ddr_delay_matching"].includes(name)).reduce((sum, [, value]) => sum + Number(value), 0)
    records.push({ side, status: row.status, connected: row.assessment.connectedNets, requested: row.assessment.requestedNets, seconds: row.wallMs / 1000, peakMiB: row.peakRssMb, physicalFindings, geometryErrors: row.assessment.geometryErrors, findings: row.assessment.findings, constraints: row.assessment.ddrConstraints, skew: row.assessment.ddrSkew, delays: row.assessment.ddrDelayMatching, packageMatching: row.assessment.ddrPackageMatching, errors: row.progress.errors, copperHash: createHash("sha256").update(JSON.stringify(copper)).digest("hex"), fixtureHashes: results.fixtureHashes, dependencies: results.dependencies })
  }
  const [base, head] = records
  const regressions = []
  if (JSON.stringify(base.fixtureHashes) !== JSON.stringify(head.fixtureHashes)) regressions.push("Input hashes differ")
  if (JSON.stringify(base.dependencies) !== JSON.stringify(head.dependencies)) regressions.push("Dependency labels differ")
  if (head.connected < base.connected) regressions.push("Connected signals decreased")
  if (head.physicalFindings > base.physicalFindings || head.geometryErrors.length > base.geometryErrors.length) regressions.push("Physical findings increased")
  if (request === "unchanged") {
    for (const before of base.constraints ?? []) {
      const after = head.constraints.find((constraint: { name: string }) => constraint.name === before.name)
      if (before.status === "met" && after?.status !== "met") regressions.push(`Source timing regressed: ${before.name}`)
    }
  }
  if (request === "coupled" && head.connected !== 50) regressions.push("Coupled OrangeCrab did not connect all signals")
  const result = { board, request, records, regressions }
  await Bun.write(`accepted/${board}-${request}.json`, JSON.stringify(result, null, 2))
  console.log("COUPLED_ROOT_COMPARISON:" + JSON.stringify(result))
  all.push(result)
}
await Bun.write("accepted/all-ten.json", JSON.stringify(all, null, 2))
if (all.some(result => result.regressions.length)) throw Error("Source comparison has regressions; inspect the retained assessments")
