import { createHash } from "node:crypto"
import { readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"

const variant = process.argv[2]
const runtime = resolve(".runtime/existing")
const path = `${runtime}/node_modules/@tscircuit/core-ddr-benchmark/user-circuits/h616.tsx`
const original = readFileSync(path, "utf8")
const meanProp = /^\s*lengthSkewReference="mean"\n/gm
if ([...original.matchAll(meanProp)].length !== 3)
  throw Error("Expected the three original mean declarations")

const classes = ["ADDR_LEN", "L_BYTE_LANE_LEN", "H_BYTE_LANE_LEN"]
const requested = {
  full_ranges: classes,
  address_only: ["ADDR_LEN"],
  bytes_only: ["L_BYTE_LANE_LEN", "H_BYTE_LANE_LEN"],
  coupling_control: [],
}[variant]
if (!requested) throw Error("Unknown control")
const classBus = /      <bus\n        name="(ADDR_LEN|L_BYTE_LANE_LEN|H_BYTE_LANE_LEN)"[\s\S]*?      \/>\n/g
const stripClasses = (source: string): string => source.replace(classBus, "")
const withoutMode = original.replace(meanProp, "")
const updated = withoutMode.replace(classBus, (bus, name) =>
  requested.includes(name) ? bus : "",
)
if (stripClasses(original) !== stripClasses(updated))
  throw Error("A non-comparison-bus change would alter this control")
if (updated.includes("lengthSkewReference")) throw Error("New API remains")
writeFileSync(path, updated)

const coreEntry = Bun.resolveSync("@tscircuit/core", runtime)
const busEntry = Bun.resolveSync("@tscircuit/bus-lanes-solver", runtime)
const core = readFileSync(coreEntry, "utf8")
const bus = readFileSync(busEntry, "utf8")
if (core.includes("lengthSkewReference")) throw Error("Core contains the new API")
const previousBus = process.env.EXISTING_API_BASELINE_BUS === "0.0.79"
if (previousBus) {
  if (!/preferPackageOnlyTuning\s*===\s*true/.test(bus))
    throw Error("Expected the previous published Bus implementation")
} else if (!/preferPackageOnlyTuning\s*!==\s*false/.test(bus))
  throw Error("Published Bus coupling fix missing")
const sha = (source: string): string =>
  createHash("sha256").update(source).digest("hex")
const provenance = {
  variant,
  requestedRangeClasses: requested,
  diagnosticOnly: variant !== "full_ranges",
  originalTsxHash: sha(original),
  controlTsxHash: sha(updated),
  coreBundleHash: sha(core),
  busBundleHash: sha(bus),
  geometryAndOtherRequestsUnchanged: true,
  coreSource: previousBus ? "published-core-0.0.2526" : "d2631da574a26b9a9e59186b7f38c8d06463772c",
  busVersion: previousBus ? "0.0.79" : "0.0.80",
  benchmarkSource: "69fbd34817cc4cbc1b5c425409cbfec5dbff6627",
}
writeFileSync("../results/control.json", JSON.stringify(provenance, null, 2))
console.log("EXISTING_API_CONTROL:" + JSON.stringify(provenance))
