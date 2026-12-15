import { createHash } from "node:crypto"
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"

const root = process.env.GITHUB_WORKSPACE!
const base = resolve(root, "base")
const head = resolve(root, "head")
const { benchmarkSamples } = await import(`${base}/benchmarks/benchmark-catalog.ts`)
const { prepareDataset31Samples } = await import(`${base}/benchmarks/prepare-dataset31.ts`)
const { runSampleProcess } = await import(`${base}/benchmarks/run-sample-process.ts`)
const { dataset31Source } = await import(`${base}/scripts/generate-repro/dataset31-source.ts`)
const definitions = benchmarkSamples.filter((sample) => sample.chip === process.env.CHIP)
if (definitions.length !== 12) throw Error("Expected twelve unchanged Dataset31 directions")
const hash = (value) => createHash("sha256").update(value).digest("hex")
const dependencies = [base, head].map((path) => Bun.resolveSync("@tscircuit/capacity-autorouter", path))
if (statSync(dependencies[0]).ino === statSync(dependencies[1]).ino) throw Error("Shared writable dependency")
if (hash(readFileSync(dependencies[0])) !== hash(readFileSync(dependencies[1]))) throw Error("Different dependency implementations")
const samples = await prepareDataset31Samples(definitions.map((sample) => sample.id), resolve(root, "inputs"))
const rows = []
mkdirSync(resolve(root, "reports"), { recursive: true })
for (const [index, sample] of samples.entries()) {
  const inputHash = hash(JSON.stringify(sample))
  const measured = {}
  for (const side of index % 2 ? ["head", "base"] : ["base", "head"]) {
    const checkout = side === "base" ? base : head
    const result = await runSampleProcess(sample, {concurrency: 1, sampleTimeoutSeconds: 120}, resolve(checkout, "benchmarks/benchmark-worker.ts"))
    measured[side] = {status: result.status, connections: result.connections, routed: result.routed, validatedBreakouts: result.validatedBreakouts, attempts: result.attempts, vias: result.vias, milliseconds: result.milliseconds, hasError: result.error !== undefined, svgHash: result.svg ? hash(result.svg) : null}
    if (hash(JSON.stringify(sample)) !== inputHash) throw Error("Benchmark worker changed its input")
  }
  const row = {sample: sample.id, inputHash, ...measured}
  rows.push(row)
  writeFileSync(resolve(root, "reports", `${process.env.CHIP}.json`), JSON.stringify({source: dataset31Source, base: "12414dfa7272d6ac24fdde4b664f9cf4340848bc", head: "851b2ad8d3906a4f203cacc266a6cdff7b706c26", bun: Bun.version, timeoutSeconds: 120, workers: 1, rows}, null, 2))
  console.log("A13_FANOUT_DATASET31_RESULT:" + JSON.stringify(row))
}
if (rows.some((row) => row.head.routed < row.base.routed || row.base.status === "solved" && row.head.status !== "solved")) throw Error("Dataset31 routing regression")
