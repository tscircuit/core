import { createHash } from "node:crypto"
import { readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"

const runtime = resolve(".runtime/existing")
const corePath = Bun.resolveSync("@tscircuit/core", runtime)
const source = readFileSync(corePath, "utf8")
const start = source.indexOf("var BusLanesAutorouter = class")
const end = source.indexOf("\n// lib/", start)
if (start < 0 || end < 0) throw Error("Bus adapter boundary missing")
const adapter = source.slice(start, end)
if (adapter.split("this.solver.visualize()").length !== 2)
  throw Error("Expected one Bus adapter preview call")
const instrumented = adapter.replace("this.solver.visualize()", `(() => {
  const solver = this.solver;
  if (!solver.__h616Diagnostic) {
    solver.__h616Diagnostic = true;
    globalThis.__h616LaneDiagnostics = [];
    const original = solver._step;
    solver._step = function (...args) {
      const child = this.child;
      if (child && !child.__h616Diagnostic) {
        if (!child.match.toString().includes('__h616MatchingRejectCounts'))
          throw Error('The executed Core child matcher is missing the diagnostic collector');
        child.__h616Diagnostic = true;
        const fail = child.fail;
        const pipeline = this;
        child.fail = function (code, message) {
          const input = this.input;
          const row = {
            elapsedMs: performance.now(), code,
            matchingFailure: [
              'Insufficient tuning clearance',
              'No shared tuning corridor',
              'Coupled tuning candidate budget exhausted',
              'Smooth tuning candidate budget exhausted',
              'No clear conventional approach corners',
              'Length tuning introduced a sharp corner',
              'Length tuning separated the shared pair rails',
              'Length tuning separated the exterior pair rails',
              'Final self-clearance violation',
              'Final copper clearance violation',
              'Final bus length skew violation'
            ].find(reason => String(message).includes(reason)) ?? null,
            unfinishedConnectionIndices: input.connections.flatMap((c,i) => String(message).split(/[, :]+/).includes(c.name) ? [i] : []),
            matchingRejectionCounts: {...globalThis.__h616MatchingRejectCounts},
            matchingCollectorExecuted: this.match.toString().includes('__h616MatchingRejectCounts'),
            busClass: this.constructor.name,
            childPhase: this.phase, childIterations: this.iterations,
            childBudget: this.MAX_ITERATIONS,
            childAttempt: this.attempt, lane: this.lane,
            pairIndex: this.pairIndex, pairVariant: this.pairVariant,
            traceCount: this.traces.length,
            coupledTraceCount: this.traces.filter(t => t.coupledSection).length,
            pipelineIterations: pipeline.iterations,
            layerAttempt: pipeline.attempt,
            carrierStrategy: pipeline.carrierStrategy,
            connectionCount: input.connections.length,
            busCount: input.buses?.length ?? 0,
            fixedTraceCount: input.traces?.length ?? 0
          };
          globalThis.__h616LaneDiagnostics.push(row);
          return fail.call(this, code, message);
        };
      }
      return original.apply(this, args);
    };
  }
  return solver.visualize();
})()`)
const updated = source.slice(0, start) + instrumented + source.slice(end)
writeFileSync(corePath, updated)
const workerPath = `${runtime}/node_modules/@tscircuit/core-ddr-benchmark/scripts/worker.tsx`
const worker = readFileSync(workerPath, "utf8")
const insertion = "const circuit = new RootCircuit()"
if (worker.split(insertion).length !== 2) throw Error("Worker hook not unique")
writeFileSync(workerPath, worker.replace(insertion, `${insertion}
let lastDiagnostics = -1
circuit.on('autorouting:progress', event => {
  const rows = (globalThis as any).__h616LaneDiagnostics ?? []
  if(rows.length === lastDiagnostics)return
  lastDiagnostics = rows.length
  writeFileSync(join(output,'lane-diagnostics.json'),JSON.stringify(rows))
})`))
const control = JSON.parse(readFileSync("../results/control.json", "utf8"))
control.runtimeInstrumentation = "capture_child_rejections"
control.instrumentedCoreBundleHash = createHash("sha256").update(updated).digest("hex")
writeFileSync("../results/control.json", JSON.stringify(control, null, 2))
console.log("ROUTING_DIAGNOSTIC_CONTROL:" + JSON.stringify(control))
