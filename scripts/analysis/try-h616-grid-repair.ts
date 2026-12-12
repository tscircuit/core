import { createHash } from "node:crypto"
import { readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"

const mode = process.argv[2]
if (!["current", "repair_all_grid_jogs", "full_original_folding"].includes(mode)) throw Error("Unknown diagnostic")
const runtime = resolve(".runtime/existing")
const busPath = Bun.resolveSync("@tscircuit/bus-lanes-solver", runtime)
const original = readFileSync(busPath, "utf8")
const guard = /!deferRetainedSelfClearance\s*&&\s*input\.buses\?\.some\(\([\w$]+\) => [\w$]+\.skewReference\)/g
if ([...original.matchAll(guard)].length !== 1) throw Error("Expected one mean-only jog-repair guard")
let updated = original
if (mode === "repair_all_grid_jogs") updated = original.replace(guard, "!deferRetainedSelfClearance")
if (mode === "full_original_folding") {
  const folding = /quickOriginal\s*\|\|\s*compactCorridors\.has\(corridor\)/g
  if ([...original.matchAll(folding)].length !== 1) throw Error("Expected one original folding preference")
  updated = original.replace(folding, "corridor === original || compactCorridors.has(corridor)")
}
const failureKinds = ["Insufficient tuning clearance", "No shared tuning corridor", "Coupled tuning candidate budget exhausted", "Smooth tuning candidate budget exhausted", "No clear conventional approach corners", "Length tuning introduced a sharp corner", "Length tuning separated the shared pair rails", "Length tuning separated the exterior pair rails"]
const bankCode = updated.indexOf("compactCorridors.has(corridor)")
const classStart = updated.lastIndexOf("var BusLanesSolver", bankCode)
const classEnd = updated.indexOf("\n// lib/", classStart)
if (classStart < 0 || classEnd < 0) throw Error("Bus lane class boundary missing")
const laneClass = updated.slice(classStart, classEnd)
const rejectionHandler = /catch \(([\w$]+)\) \{\s*[\w$]+ = \1;/g
if (![...laneClass.matchAll(rejectionHandler)].length) {
  console.log(laneClass.slice(laneClass.indexOf("private match"), laneClass.indexOf("private match") + 100))
  throw Error("Expected matching rejection handlers")
}
const measuredClass = laneClass.replace(rejectionHandler, (handler, caught) => `${handler}
  globalThis.__h616MatchingRejectCounts ??= {};
  const rejectionKind = ${JSON.stringify(failureKinds)}.find(reason => String(${caught}).includes(reason)) ?? 'other';
  globalThis.__h616MatchingRejectCounts[rejectionKind] = (globalThis.__h616MatchingRejectCounts[rejectionKind] ?? 0) + 1;
`)
updated = updated.slice(0, classStart) + measuredClass + updated.slice(classEnd)
writeFileSync(busPath, updated)
const { BusLanesSolver } = await import(busPath)
if (!BusLanesSolver.prototype.match.toString().includes("__h616MatchingRejectCounts"))
  throw Error("Exported Bus solver did not execute the instrumented matching implementation")
const control = JSON.parse(readFileSync("../results/control.json", "utf8"))
control.experimentalRoutingChange = mode
control.experimentalBusBundleHash = createHash("sha256").update(updated).digest("hex")
control.executedMatchHash = createHash("sha256").update(BusLanesSolver.prototype.match.toString()).digest("hex")
control.exportedBusClass = BusLanesSolver.name
writeFileSync("../results/control.json", JSON.stringify(control, null, 2))
console.log("H616_GRID_REPAIR_CONTROL:" + JSON.stringify(control))
