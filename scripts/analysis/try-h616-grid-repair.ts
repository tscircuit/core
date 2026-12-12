import { createHash } from "node:crypto"
import { readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"

const mode = process.argv[2]
if (!["current", "repair_all_grid_jogs"].includes(mode)) throw Error("Unknown diagnostic")
const runtime = resolve(".runtime/existing")
const busPath = Bun.resolveSync("@tscircuit/bus-lanes-solver", runtime)
const original = readFileSync(busPath, "utf8")
const guard = /!deferRetainedSelfClearance\s*&&\s*input\.buses\?\.some\(\([\w$]+\) => [\w$]+\.skewReference\)/g
if ([...original.matchAll(guard)].length !== 1) throw Error("Expected one mean-only jog-repair guard")
const updated = mode === "current" ? original : original.replace(guard, "!deferRetainedSelfClearance")
writeFileSync(busPath, updated)
const control = JSON.parse(readFileSync("../results/control.json", "utf8"))
control.experimentalRoutingChange = mode
control.experimentalBusBundleHash = createHash("sha256").update(updated).digest("hex")
writeFileSync("../results/control.json", JSON.stringify(control, null, 2))
console.log("H616_GRID_REPAIR_CONTROL:" + JSON.stringify(control))
