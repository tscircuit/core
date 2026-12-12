import { createHash } from "node:crypto"
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"

const [runtimeDirectory, circuitId, outputDirectory] = process.argv.slice(2)
const runtime = resolve(runtimeDirectory)
const output = resolve(outputDirectory)
const benchmark = resolve(runtime, "node_modules/@tscircuit/core-ddr-benchmark")
const sdk = await import(Bun.resolveSync("tscircuit", runtime))
const selectedCore = await import(Bun.resolveSync("@tscircuit/core", runtime))
if (sdk.RootCircuit !== selectedCore.RootCircuit) throw new Error("SDK resolved a different Core runtime")
console.log("SDK_CORE_RUNTIME_IDENTITY:true")
const { runAttempt } = await import(`${benchmark}/scripts/run-attempt.ts`)
const { fingerprint } = await import(`${benchmark}/scripts/fingerprint.ts`)
const manifest = JSON.parse(readFileSync(`${benchmark}/manifest.json`, "utf8"))
const fixture = manifest.circuits.find((circuit) => circuit.id === circuitId)
if (!fixture) throw new Error("Unknown DDR circuit")
const sha256 = (bytes: Uint8Array): string =>
  createHash("sha256").update(bytes).digest("hex")
const fixtureHash = sha256(readFileSync(`${benchmark}/${fixture.file}`))
if (fixtureHash !== fixture.sha256) throw new Error("Fixture hash mismatch")

mkdirSync(output, { recursive: true })
const packages = {}
for (const name of [
  "tscircuit",
  "@tscircuit/core",
  "@tscircuit/bus-lanes-solver",
  "@tscircuit/capacity-autorouter",
  "@tscircuit/fanout-solver",
  "@tscircuit/checks",
  "@tscircuit/props",
  "circuit-json",
]) {
  const packagePath = `${runtime}/node_modules/${name}/package.json`
  const packageJson = JSON.parse(readFileSync(packagePath, "utf8"))
  const entry = Bun.resolveSync(name, runtime)
  packages[name] = {
    version: packageJson.version,
    entry,
    sha256: sha256(readFileSync(entry)),
    inode: statSync(entry).ino,
  }
}
console.log("PUBLISHED_DDR_PACKAGES:" + JSON.stringify(packages))
// The benchmark worker imports this adapter, which only exports the public SDK.
// The original worker, TSX circuits, geometry and assessment remain unchanged.
const row = await runAttempt({
  corePath: runtime,
  fixture,
  dir: resolve(output, circuitId),
  budgetMs: 120_000,
  mode: "render",
})
let assessment = row.assessment
if (process.env.COMMON_VALIDATOR_RUNTIME) {
  const validator = resolve(process.env.COMMON_VALIDATOR_RUNTIME)
  const child = Bun.spawn([process.execPath, `${benchmark}/scripts/assess.ts`, validator, circuitId, resolve(output, circuitId)], { stdout: "ignore", stderr: "inherit" })
  if (await child.exited !== 0) throw new Error("Common validator failed")
  assessment = JSON.parse(readFileSync(`${output}/${circuitId}/assessment.json`, "utf8"))
}
const excludedFindings = new Set([
  "missing_traces",
  "disconnected_ports",
  "ddr_constraints",
  "ddr_matching",
  "ddr_package_matching",
  "ddr_delay_matching",
])
const physicalFindings = assessment
  ? Object.entries(assessment.findings)
      .filter(([name]) => !excludedFindings.has(name))
      .reduce((sum, [, count]) => sum + Number(count), 0)
  : null
const circuitPath = `${output}/${circuitId}/circuit.json`
const circuitJson = JSON.parse(readFileSync(circuitPath, "utf8"))
const copper = circuitJson.filter((element) =>
  ["pcb_trace", "pcb_via"].includes(element.type),
)
const record = {
  circuit: circuitId,
  sdk: packages.tscircuit.version,
  benchmarkRevision: fingerprint(benchmark),
  fixtureHash,
  userTsxHash: sha256(readFileSync(`${benchmark}/user-circuits/${circuitId}.tsx`)),
  timeoutSeconds: 120,
  bunVersion: Bun.version,
  status: row.status,
  connected: assessment?.connectedNets ?? null,
  requested: assessment?.requestedNets ?? fixture.nets,
  physicalFindings,
  geometryErrors: assessment?.geometryErrors.length ?? null,
  seconds: row.wallMs / 1000,
  peakMiB: row.peakRssMb,
  copperHash: sha256(Buffer.from(JSON.stringify(copper))),
  constraints: assessment?.ddrConstraints ?? [],
  skew: assessment?.ddrSkew ?? [],
  matching: assessment?.ddrMatching ?? [],
  delays: assessment?.ddrDelayMatching ?? [],
  phases: row.progress?.phases ?? [],
  failures: row.progress?.errors.map((error) =>
    String(error).replace(/(?:source|pcb)_[A-Za-z0-9_]+/g, "ID"),
  ),
  packages,
}
writeFileSync(`${output}/public.json`, JSON.stringify(record, null, 2))
console.log("PUBLISHED_DDR_RESULT:" + JSON.stringify(record))
if (!assessment || row.status === "crashed")
  throw new Error("Published SDK render or assessment crashed")
