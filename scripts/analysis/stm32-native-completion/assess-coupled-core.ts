import { readFileSync } from "node:fs"
import { resolve } from "node:path"

const [resultDirectory, validatorDirectory] = process.argv.slice(2)
const { pairCouplingReports } = await import(resolve(validatorDirectory, "lib/pair-coupling.ts"))
const { pairLengthReports } = await import(resolve(validatorDirectory, "lib/route-lengths.ts"))
const result = JSON.parse(readFileSync(resolve(resultDirectory, "public.json"), "utf8"))
const input = JSON.parse(readFileSync(resolve(resultDirectory, "stmp157/phase-1-start.srj.json"), "utf8"))
const traces = JSON.parse(readFileSync(resolve(resultDirectory, "stmp157/circuit.json"), "utf8")).filter(element => element.type === "pcb_trace")
const matching = pairLengthReports(input, traces)
const coupling = pairCouplingReports(input, traces)
const requested = input.differentialPairs?.length ?? 0
const accepted = result.connected === 74 && result.requested === 74 &&
  result.physicalFindings === 0 && result.geometryErrors === 0 && requested === 5 &&
  input.differentialPairs.every(pair => pair.traceGap === 0.127 && pair.maxUncoupledLength === 7.5 && pair.lengthTolerance <= 0.1) &&
  matching.length === requested && matching.every(report => report.matched) &&
  coupling.length === requested && coupling.every(report => report.matched)
console.log("STM32_FULL_COUPLING_ACCEPTANCE:" + JSON.stringify({
  accepted,
  connected: result.connected,
  requested: result.requested,
  physicalFindings: result.physicalFindings,
  geometryErrors: result.geometryErrors,
  seconds: result.seconds,
  peakMiB: result.peakMiB,
  userTsxHash: result.userTsxHash,
  inputPairs: input.differentialPairs.map(({connectionNames, ...rules}) => rules),
  matching: matching.map(report => ({matched:report.matched, skewMm:report.skewMm, toleranceMm:report.toleranceMm})),
  coupling: coupling.map((report, index) => ({pair: index, matched: report.matched, uncoupled: report.conductors.map(conductor => conductor.uncoupledLengthMm)})),
}))
if (process.env.REQUIRE_FULL_COUPLING === "true" && !accepted) throw Error("STM32 coupling goal was not met")
