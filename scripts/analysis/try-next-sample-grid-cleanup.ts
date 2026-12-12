import { createHash } from "node:crypto"
import { readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"

const runtime = resolve(".runtime/head")
const corePath = Bun.resolveSync("@tscircuit/core", runtime)
const source = readFileSync(corePath, "utf8")
const guard = /!deferRetainedSelfClearance\s*&&\s*input\.buses\?\.some\(\([\w$]+\) => [\w$]+\.skewReference\)/g
if ([...source.matchAll(guard)].length !== 1) throw Error("Expected one matching cleanup guard in executed Core")
const updated = process.argv[2] === "shared_grid_cleanup" ? source.replace(guard, "!deferRetainedSelfClearance") : source
writeFileSync(corePath, updated)
const control = JSON.parse(readFileSync("../results/control.json", "utf8"))
control.solverControl = process.argv[2]
control.executedCoreBundleHash = createHash("sha256").update(updated).digest("hex")
writeFileSync("../results/control.json", JSON.stringify(control, null, 2))
console.log("NEXT_SAMPLE_EXECUTED_CONTROL:" + JSON.stringify(control))
