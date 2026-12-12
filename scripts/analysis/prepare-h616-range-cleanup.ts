import { createHash } from "node:crypto"
import { readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"

const runtime = resolve(".runtime/existing")
const corePath = Bun.resolveSync("@tscircuit/core", runtime)
const original = readFileSync(corePath, "utf8")
const guard = /!deferRetainedSelfClearance\s*&&\s*input\.buses\?\.some\(\([\w$]+\) => [\w$]+\.skewReference\)/g
if ([...original.matchAll(guard)].length !== 1) throw Error("Expected one mean-only grid-cleanup guard in actual Core")
const updated = original.replace(guard, "!deferRetainedSelfClearance")
writeFileSync(corePath, updated)
const control = JSON.parse(readFileSync("../results/control.json", "utf8"))
control.experimentalRoutingChange = "repair_all_grid_jogs_uninstrumented"
control.experimentalCoreBundleHash = createHash("sha256").update(updated).digest("hex")
control.repetition = process.argv[2]
writeFileSync("../results/control.json", JSON.stringify(control, null, 2))
console.log("H616_PLAIN_RANGE_CLEANUP:" + JSON.stringify(control))
