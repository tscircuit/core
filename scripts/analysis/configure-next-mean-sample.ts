import { createHash } from "node:crypto"
import { readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"

const [circuit, request] = process.argv.slice(2)
const runtime = resolve(".runtime/head")
const boardPath = `${runtime}/node_modules/@tscircuit/core-ddr-benchmark/user-circuits/${circuit}.tsx`
const original = readFileSync(boardPath, "utf8")
let board = original
if (request !== "unchanged") {
  if (circuit !== "icepi") throw Error("Only iCEPi receives diagnostic requests")
  for (const name of ["U2_byte0", "U2_byte1"]) {
    const declaration = `name="${name}"`
    if (board.split(declaration).length !== 2) throw Error("Byte declaration is not unique")
    board = board.replace(declaration, `${declaration}\n        maxLengthSkew={1.27}`)
  }
  let pairs = 0
  board = board.replace(/(<differentialpair\s+name="[^"]+")/g, (declaration) => {
    pairs++
    return `${declaration}\n        pcbTraceGap={0.1}\n        maxUncoupledLength={7.5}`
  })
  if (pairs !== 3) throw Error("Expected three physical differential pairs")
  if (request === "all_timing_and_coupling") {
    const masks = [
      {name: "U2_byte0_mask", connections: ["DDR_038", "DDR_040", "DDR_041"], skew: 0.077716},
      {name: "U2_byte1_mask", connections: ["DDR_039", "DDR_042", "DDR_043"], skew: 0.218502},
    ]
    const declarations = masks.map(({name, connections, skew}) => `      <bus name="${name}" connections={${JSON.stringify(connections)}} maxLengthSkew={${skew}} routingPhaseIndex={0} />`).join("\n")
    board = board.replace("    </board>", `${declarations}\n    </board>`)
  } else if (request !== "bytes_and_coupling") throw Error("Unknown matching request")
}
const shape = (source: string): string => source
  .replace(/<bus\b[\s\S]*?\/>/g, "")
  .replace(/<differentialpair\b[\s\S]*?\/>/g, "")
  .replace(/\s+/g, "")
if (shape(board) !== shape(original)) throw Error("Unexpected geometry, connection, phase or rule change")
writeFileSync(boardPath, board)
const core = readFileSync(Bun.resolveSync("@tscircuit/core", runtime), "utf8")
if (!core.includes("lengthSkewReference") || !/preferPackageOnlyTuning\s*!==\s*false/.test(core))
  throw Error("The actual Core bundle is missing the selected mean API or published Bus80 change")
const sha = (source: string): string => createHash("sha256").update(source).digest("hex")
const control = { circuit, request, coreHead: "79fe1cba7ec706cd2414797eefad9f749b54c1f2", benchmarkHead: "69fbd34817cc4cbc1b5c425409cbfec5dbff6627", originalTsxHash: sha(original), requestedTsxHash: sha(board), coreBundleHash: sha(core), geometryAndRulesUnchanged: true, budgetSeconds: 120 }
writeFileSync("../results/control.json", JSON.stringify(control, null, 2))
console.log("NEXT_MEAN_CONTROL:" + JSON.stringify(control))
