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
  return {...row, side, request, phaseInputHash: sha(JSON.stringify(input)), hardMet: hard.filter((entry) => entry.status === "met").length, hardTotal: hard.length, coupling}
})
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
if (circuitId === "icepi") {
  for (const row of measured) {
    if (row.status !== "passed" || row.connected !== row.requested || row.physicalFindings !== 0) continue
    if ((request === "complete") !== (row.side === "head")) continue
    const circuit = JSON.parse(readFileSync(`../results/${row.side}/${circuitId}/circuit.json`, "utf8"))
    const { convertCircuitJsonToPcbSvg } = await import(Bun.resolveSync("circuit-to-svg", resolve(".runtime/head")))
    const svg = convertCircuitJsonToPcbSvg(circuit, {width: 1400, height: 1000})
    writeFileSync(`../results/${row.side}/accepted-icepi.svg`, svg)
    console.log("ACCEPTED_ICEPI_SVG:" + JSON.stringify({side: row.side, request, sha256: sha(svg), gzipBase64: gzipSync(Buffer.from(svg)).toString("base64")}))
  }
}
