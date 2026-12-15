import { readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { loadAm3352Sample, am3352SamplePlacements } from "../../../head/scripts/am3352-samples.ts"
import { exportAm3352RoutedSnapshots } from "../../../head/scripts/snapshot-routed-am3352.ts"

const candidates = []
const comparison = []
for (const placement of am3352SamplePlacements) {
  const root = `../reports/${placement.name}`
  const reports = ["base", "head"].map((side) => {
    const log = readFileSync(`${root}/results/${side}.log`, "utf8")
    const rows = log.split("\n").filter((line) => line.startsWith("REPORT "))
    if (rows.length !== 1) throw Error("Expected one fresh solve report")
    return JSON.parse(rows[0].slice(7))
  })
  const [base, head] = reports
  if (!base.solved || !head.solved || base.status !== "solved" || head.status !== "solved" || base.inputSha256 !== head.inputSha256) throw Error("Fresh paired AM3352 acceptance failed: " + placement.name)
  const before = JSON.parse(readFileSync(`${root}/results/base/routes/${placement.name}.json`, "utf8"))
  const saved = JSON.parse(readFileSync(`${root}/results/head/routes/${placement.name}.json`, "utf8"))
  const { metadata } = await loadAm3352Sample(placement.name)
  candidates.push({solver: {...saved, getOutput: () => saved.output}, metadata})
  const metrics = (report) => ({solved: report.solved, requested: report.requestedSignals, connected: report.routedSignals, seconds: report.solveMilliseconds / 1000, iterations: report.iterations})
  comparison.push({sample: placement.name, base: metrics(base), head: metrics(head), sameCopper: JSON.stringify(before.traces) === JSON.stringify(saved.traces), source: "0f9f8cf479968618dc88833c2ed49f681287564a"})
}
writeFileSync("../gallery/paired-results.json", JSON.stringify(comparison, null, 2))
const validation = await exportAm3352RoutedSnapshots(candidates, resolve("../gallery"))
writeFileSync("../gallery/validation.json", JSON.stringify(validation, null, 2))
console.log("FRESH_AM3352_PAIRED_RESULTS:" + JSON.stringify(comparison))
for (const row of comparison) {
  const name = `${row.sample}-solved.png`
  console.log("ACCEPTED_AM3352_PNG:" + JSON.stringify({name, base64: readFileSync(`../gallery/${name}`).toString("base64")}))
}
