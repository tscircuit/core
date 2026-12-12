import { createHash } from "node:crypto"
import { readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"

const mode = process.argv[2]
if (!["timed_visuals", "disabled_visuals_diagnostic"].includes(mode))
  throw Error("Unknown profile control")
const runtime = resolve(".runtime/existing")
const corePath = Bun.resolveSync("@tscircuit/core", runtime)
const source = readFileSync(corePath, "utf8")
const start = source.indexOf("var BusLanesAutorouter = class")
if (start < 0) throw Error("Bus adapter class not found")
const end = source.indexOf("\n// lib/", start)
if (end < 0) throw Error("Bus adapter boundary not found")
const adapter = source.slice(start, end)
if (adapter.split("this.solver.visualize()").length !== 2)
  throw Error("Expected one Bus preview call")
const expression = mode === "timed_visuals" ? "this.solver.visualize()" : "undefined"
const instrumented = adapter.replace("this.solver.visualize()", `(() => {
  const profile = globalThis.__h616PreviewProfile ??= {calls: 0, visualizationMs: 0};
  const started = performance.now();
  const graphics = ${expression};
  profile.calls++;
  profile.visualizationMs += performance.now() - started;
  profile.phase = this.solver.phase;
  profile.childPhase = this.solver.child?.phase;
  profile.iterations = this.solver.iterations;
  profile.traces = this.solver.traces.length;
  return graphics;
})()`)
const updated = source.slice(0, start) + instrumented + source.slice(end)
writeFileSync(corePath, updated)
const workerPath = `${runtime}/node_modules/@tscircuit/core-ddr-benchmark/scripts/worker.tsx`
const worker = readFileSync(workerPath, "utf8")
const insertion = "const circuit = new RootCircuit()"
if (worker.split(insertion).length !== 2) throw Error("Worker hook not unique")
writeFileSync(workerPath, worker.replace(insertion, `${insertion}
const routingProfiles = []
let lastProfileMs = -Infinity
let lastPhase = ''
circuit.on('autorouting:progress', event => {
  const now = performance.now()
  if(now-lastProfileMs<5000 && event.phase===lastPhase)return
  lastProfileMs=now
  lastPhase=event.phase
  routingProfiles.push({elapsedMs:now-started,steps:event.steps,phase:event.phase,preview:{...(globalThis as any).__h616PreviewProfile}})
  writeFileSync(join(output,'pipeline-profile.json'),JSON.stringify(routingProfiles))
})`))
const control = JSON.parse(readFileSync("../results/control.json", "utf8"))
control.runtimeInstrumentation = mode
control.instrumentedCoreBundleHash = createHash("sha256").update(updated).digest("hex")
control.previewDisabledDiagnosticOnly = mode !== "timed_visuals"
writeFileSync("../results/control.json", JSON.stringify(control, null, 2))
console.log("ROUTING_PROFILE_CONTROL:" + JSON.stringify(control))
