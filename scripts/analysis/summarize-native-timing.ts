import { readdirSync, readFileSync } from "node:fs"
import { createHash } from "node:crypto"
import { join } from "node:path"

const root = process.argv[2]
const board = process.env.BOARD!
const { busLengthReports, pairLengthReports } = await import(join(root, "core/node_modules/@tscircuit/bus-lanes-solver/dist/index.js"))
const { pairCouplingReports } = await import(join(root, "bus/lib/pair-coupling.ts"))
const hash = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex")
const read = (path: string) => JSON.parse(readFileSync(path, "utf8"))
const runs = ["native", "diagnostic"].map(variant => {
  const results = read(join(root, `results/${variant}/results.json`))
  const circuit = read(join(root, `results/${variant}/${board}/circuit.json`))
  const row = results.cases[0]
  return { variant, core: results.coreCommit, dependencies: results.dependencies,
    status: row.status, seconds: row.wallMs / 1000, peakMiB: row.peakRssMb,
    connected: row.assessment.connectedNets, requested: row.assessment.requestedNets,
    findings: row.assessment.findings, geometryErrors: row.assessment.geometryErrors,
    constraints: row.assessment.ddrConstraints, skew: row.assessment.ddrSkew,
    delay: row.assessment.ddrDelayMatching, packageMatching: row.assessment.ddrPackageMatching,
    copperHash: hash(circuit.filter((element: any) => ["pcb_trace", "pcb_via"].includes(element.type))),
    phases: row.progress.phases, errors: row.progress.errors,
  }
})
const captures = readdirSync(join(root, "results/pipeline")).sort().map(file => {
  const state = read(join(root, "results/pipeline", file))
  const input = state.input
  const completed = state.solved
  const report = { phase: state.phase, iterations: state.iterations, solved: state.solved,
    failed: state.failed, error: state.error, generatedTraceCount: state.traces.length,
    generatedCopperHash: hash(state.traces), inputHash: hash(input),
    connectionCount: input.connections.length, fixedTraceCount: input.traces?.length ?? 0,
    buses: input.buses, differentialPairs: input.differentialPairs,
    busReports: completed ? busLengthReports(input, state.traces) : [],
    pairReports: completed ? pairLengthReports(input, state.traces) : [],
    coupling: completed ? pairCouplingReports(input, state.traces) : [],
    // Default-gap sampling is diagnostic only, not an added routing constraint.
    sampledCoupling: completed ? pairCouplingReports({ ...input, differentialPairs: input.differentialPairs?.map((pair: any) => ({ ...pair, traceGap: pair.traceGap ?? input.minTraceToPadEdgeClearance ?? input.defaultObstacleMargin ?? 0.075 })) }, state.traces) : [],
  }
  return report
})
const bundles = Object.fromEntries(["bus-lanes-solver", "capacity-autorouter", "fanout-solver"].map(name => [name, createHash("sha256").update(readFileSync(join(root, `core/node_modules/@tscircuit/${name}/dist/index.js`))).digest("hex")]))
console.log(JSON.stringify({ board, runs, diagnosticPreservesCopper: runs[0].copperHash === runs[1].copperHash, bundles, captures }, null, 2))
