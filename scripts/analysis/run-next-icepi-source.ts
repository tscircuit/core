import { createHash } from "node:crypto"
import { readFileSync, writeFileSync } from "node:fs"
import { gunzipSync } from "node:zlib"
import { BusLanesPipelineSolver } from "../../../bus/lib/bus-lanes-pipeline-solver.ts"
import { busLengthReports, pairLengthReports } from "../../../bus/lib/route-lengths.ts"
import { pairCouplingReports } from "../../../bus/lib/pair-coupling.ts"
import { validateRoutedCopperDrc } from "../../../bus/node_modules/@tscircuit/fanout-solver"
import { measureSignalPath } from "../../../bus/lib/measure-signal-path.ts"

const capture = JSON.parse(readFileSync("scripts/analysis/icepi-profile-input.json", "utf8"))
const raw = gunzipSync(Buffer.from(capture.gzipBase64, "base64"))
if (createHash("sha256").update(raw).digest("hex") !== capture.sha256) throw Error("Captured input changed")
const input = JSON.parse(raw.toString())
for (const [index, limit] of [0.077716, 0.218502].entries()) {
  const byte = input.buses.find((bus) => bus.name === `U2_byte${index}`)
  input.buses.push({busId: `mask_${index}`, name: `mask_${index}`, connectionNames: byte.connectionNames.slice(-3), maxLengthSkew: limit})
}
if (process.env.SOURCE_MODE === "native_complete_requests") {
  const clocks = input.differentialPairs[2].connectionNames
  const address = input.buses.find((bus) => bus.name === "U2_address_command")
  input.buses.push({busId: "address_to_clock", connectionNames: [...address.connectionNames, ...clocks], maxLengthSkew: 15.24})
  input.buses.push({busId: "strobe_to_clock", connectionNames: input.differentialPairs.flatMap((pair) => pair.connectionNames), maxLengthSkew: 20.32})
}
const started = performance.now()
const solver = new BusLanesPipelineSolver(input, {reserveEscapeSites: "auto", hasLaterBusRequest: false})
const originalBudget = solver.MAX_ITERATIONS
const phases = []
let lastPhase = ""
while (!solver.solved && !solver.failed && performance.now() - started < 120000) {
  for (let i = 0; i < 200 && !solver.solved && !solver.failed; i++) solver.step()
  if (solver.phase === lastPhase) continue
  lastPhase = solver.phase
  phases.push({seconds: (performance.now() - started) / 1000, iterations: solver.iterations, phase: solver.phase, attempt: solver.attempt, strategy: solver.carrierStrategy.name, count: solver.child?.traces.length ?? 0})
}
const connected = solver.solved ? input.connections.filter((connection) => measureSignalPath({input, traces: solver.traces, connectionName: connection.name, from: connection.pointsToConnect[0], to: connection.pointsToConnect[1]}) !== null).length : 0
const drc = solver.solved ? validateRoutedCopperDrc({inputSrj: input, routedSrj: {...input, traces: solver.traces}, clearance: input.minTraceToPadEdgeClearance, allowBlindAndBuriedVias: false}) : null
if (solver.solved) writeFileSync("../results/accepted-traces.json", JSON.stringify(solver.traces))
const result = {connected, requested: input.connections.length, physicalDrcValid: drc?.valid ?? null, sourceControl: process.env.SOURCE_MODE, inputHash: capture.sha256, diagnosticOnly: true, originalBudget, solved: solver.solved, failed: solver.failed, error: solver.error, phase: solver.phase, seconds: (performance.now() - started) / 1000, iterations: solver.iterations, traces: solver.traces.length, phases, buses: busLengthReports(input, solver.traces).map((bus) => ({matched: bus.matched, skewMm: bus.skewMm, limit: bus.toleranceMm})), pairs: pairLengthReports(input, solver.traces).map((pair) => ({matched: pair.matched, skewMm: pair.skewMm, limit: pair.toleranceMm})), coupling: pairCouplingReports(input, solver.traces).map((pair) => ({matched: pair.matched, uncoupledMm: pair.conductors.map((leg) => leg.uncoupledLengthMm)})), copperHash: createHash("sha256").update(JSON.stringify(solver.traces)).digest("hex")}
writeFileSync("../results/source-result.json", JSON.stringify(result, null, 2))
console.log("NEXT_SOURCE_ALLOCATION_RESULT:" + JSON.stringify(result))
