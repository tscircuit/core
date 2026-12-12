import { readFileSync, writeFileSync } from "node:fs"
import { pairCouplingReports } from "../../../measurement/lib/pair-coupling.ts"

const control = JSON.parse(readFileSync("../results/control.json", "utf8"))
const root = `../results/${control.circuit}`
const row = JSON.parse(readFileSync("../results/public.json", "utf8"))
const circuit = JSON.parse(readFileSync(`${root}/circuit.json`, "utf8"))
const input = JSON.parse(readFileSync(`${root}/phase-1-start.srj.json`, "utf8"))
const hard = row.constraints.filter((c) => (c.severity ?? "error") === "error")
const measuredInput = {...input, differentialPairs: (input.differentialPairs ?? []).map((pair) => ({...pair, traceGap: pair.traceGap ?? input.minTraceToPadEdgeClearance ?? 0.075, maxUncoupledLength: pair.maxUncoupledLength ?? 7.5}))}
const coupling = pairCouplingReports(measuredInput, circuit.filter((element) => element.type === "pcb_trace")).map((pair, index) => ({pair: index, matched: pair.matched, targetMm: pair.maxUncoupledLengthMm, declaredTarget: input.differentialPairs[index].maxUncoupledLength !== undefined, uncoupledMm: pair.conductors.map((leg) => leg.uncoupledLengthMm), coupledFractions: pair.conductors.map((leg) => leg.coupledFraction)}))
const result = {...control, status: row.status, connected: row.connected, requested: row.requested, physicalFindings: row.physicalFindings, geometryErrors: row.geometryErrors, seconds: row.seconds, peakMiB: row.peakMiB, copperHash: row.copperHash, hardMet: hard.filter((c) => c.status === "met").length, hardTotal: hard.length, constraints: row.constraints.map((c, index) => ({index, name: c.name, severity: c.severity ?? "error", status: c.status, actualSkewMm: c.actualSkewMm, limitMm: c.maxLengthSkew})), coupling, phases: row.phases, failures: row.failures}
result.fullGoalPassed = row.status === "passed" && row.connected === row.requested && row.physicalFindings === 0 && row.geometryErrors === 0 && hard.length > 0 && hard.every((c) => c.status === "met") && coupling.length > 0 && coupling.every((p) => p.matched)
writeFileSync("../results/next-sample-result.json", JSON.stringify(result, null, 2))
console.log("NEXT_MEAN_SAMPLE_RESULT:" + JSON.stringify(result))
