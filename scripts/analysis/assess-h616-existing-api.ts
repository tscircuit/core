import { readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { pairCouplingReports } from "../../../measurement/lib/pair-coupling.ts"

const control = JSON.parse(readFileSync("../results/control.json", "utf8"))
const row = JSON.parse(readFileSync("../results/public.json", "utf8"))
const circuit = JSON.parse(readFileSync("../results/h616/circuit.json", "utf8"))
const input = JSON.parse(readFileSync("../results/h616/phase-1-start.srj.json", "utf8"))
const expectedMembers = { ADDR_LEN: 16, L_BYTE_LANE_LEN: 7, H_BYTE_LANE_LEN: 9 }
const usesMeanApi = control.variant === "full_mean"
const ranges = Object.entries(expectedMembers).map(([name, count]) => {
  const constraint = row.constraints.find((constraint) => constraint.name === name)
  const lengths = Object.values(constraint.lengthsMm) as number[]
  const complete = lengths.length === count && lengths.every(Number.isFinite)
  const range = complete ? Math.max(...lengths) - Math.min(...lengths) : null
  const mean = complete ? lengths.reduce((sum, length) => sum + length, 0) / lengths.length : null
  const meanDeviation = mean === null ? null : Math.max(...lengths.map((length) => Math.abs(length - mean)))
  if (usesMeanApi && !input.buses.some((bus) => bus.name === name && bus.skewReference === "mean"))
    throw Error("The declared mean reference was not delivered to the bus solver")
  return {
    name,
    requested: control.requestedRangeClasses.includes(name),
    limitMm: constraint.maxLengthSkew,
    complete,
    rangeMm: range,
    meanDeviationMm: meanDeviation,
    comparison: usesMeanApi ? "mean_deviation" : "range",
    met: usesMeanApi
      ? meanDeviation !== null && meanDeviation <= constraint.maxLengthSkew + 1e-7
      : range !== null && range <= constraint.maxLengthSkew + 1e-7,
  }
})
const pairReports = pairCouplingReports(input, circuit.filter((element) => element.type === "pcb_trace"))
const coupling = pairReports.map((pair, index) => {
  const lengths = pair.conductors.map((conductor) => conductor.totalLengthMm)
  const uncoupled = pair.conductors.map((conductor) => conductor.uncoupledLengthMm)
  const skew = Math.abs(lengths[0] - lengths[1])
  const limit = input.differentialPairs[index].lengthTolerance
  return {
    pair: index,
    matched: pair.matched && skew <= limit + 1e-7,
    uncoupledMm: uncoupled,
    coupledFractions: pair.conductors.map((conductor) => conductor.coupledFraction),
    skewMm: skew,
    skewLimitMm: limit,
  }
})
const hard = row.constraints.filter((constraint) => (constraint.severity ?? "error") === "error")
const connected = row.connected === 53 && row.physicalFindings === 0 && row.geometryErrors === 0
const selectedRangesMet = ranges.filter((range) => range.requested).every((range) => range.met)
const coupled = coupling.length === 3 && coupling.every((pair) => pair.matched)
const fullGoalPassed = connected && ranges.every((range) => range.met) && coupled && hard.length === 9 && hard.every((constraint) => constraint.status === "met")
const result = {
  ...control,
  status: row.status,
  connected: row.connected,
  requested: row.requested,
  physicalFindings: row.physicalFindings,
  geometryErrors: row.geometryErrors,
  seconds: row.seconds,
  peakMiB: row.peakMiB,
  copperHash: row.copperHash,
  ranges,
  coupling,
  legacyHardMet: hard.filter((constraint) => constraint.status === "met").length,
  legacyHardTotal: hard.length,
  selectedTargetPassed: connected && selectedRangesMet && coupled,
  fullGoalPassed,
  phases: row.phases,
  failures: row.failures,
}
writeFileSync("../results/existing-api-result.json", JSON.stringify(result, null, 2))
console.log("EXISTING_API_H616_RESULT:" + JSON.stringify(result))
if (fullGoalPassed && ["full_ranges", "full_mean"].includes(control.variant)) {
  const runtime = resolve(".runtime/existing")
  const { convertCircuitJsonToPcbSvg } = await import(Bun.resolveSync("circuit-to-svg", runtime))
  writeFileSync("../results/accepted-h616.svg", convertCircuitJsonToPcbSvg(circuit, { width: 1000, height: 1200 }))
}
if (!result.selectedTargetPassed) throw Error("Existing-API control did not satisfy its requested routing and coupling targets")
