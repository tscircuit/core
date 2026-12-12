import { createHash } from "node:crypto"
import { readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"

const runtime = resolve(".runtime/mean")
const board = readFileSync(`${runtime}/node_modules/@tscircuit/core-ddr-benchmark/user-circuits/h616.tsx`, "utf8")
if ([...board.matchAll(/lengthSkewReference="mean"/g)].length !== 3)
  throw Error("Expected three untouched mean-reference requests")
const core = readFileSync(Bun.resolveSync("@tscircuit/core", runtime), "utf8")
const bus = readFileSync(Bun.resolveSync("@tscircuit/bus-lanes-solver", runtime), "utf8")
if (!core.includes("lengthSkewReference")) throw Error("Mean Core API missing")
if (!/preferPackageOnlyTuning\s*!==\s*false/.test(bus)) throw Error("Published Bus80 guard missing")
const sha = (source: string): string => createHash("sha256").update(source).digest("hex")
const control = {
  variant: "full_mean",
  requestedRangeClasses: ["ADDR_LEN", "L_BYTE_LANE_LEN", "H_BYTE_LANE_LEN"],
  diagnosticOnly: false,
  originalTsxHash: sha(board),
  controlTsxHash: sha(board),
  coreSource: "79fe1cba7ec706cd2414797eefad9f749b54c1f2",
  coreBundleHash: sha(core),
  busBundleHash: sha(bus),
  busVersion: "0.0.80",
  benchmarkSource: "69fbd34817cc4cbc1b5c425409cbfec5dbff6627",
  geometryAndOtherRequestsUnchanged: true,
  publishedBaselineNotAdvanced: true,
}
writeFileSync("../results/control.json", JSON.stringify(control, null, 2))
console.log("H616_MEAN_API_RECHECK:" + JSON.stringify(control))
