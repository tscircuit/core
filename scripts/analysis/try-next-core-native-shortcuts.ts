import { createHash } from "node:crypto"
import { readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"

const mode = process.argv[2]
const entry = Bun.resolveSync("@tscircuit/core", resolve(".runtime/head"))
let source = readFileSync(entry, "utf8")
if (mode === "native_shortcuts" || mode === "shortcuts_only" || mode === "coupled_bus_shortcuts") {
  const gate = /!needsGroupedRouting\s*&&\s*/g
  const guard = /!connection\s*\|\|\s*!old\s*\|\|\s*!surfaceBridgeEligible\(state\.native, connection\)/g
  const calls = /yield\* routeSurfaceBridge\(local, connection, \{\s*maxLength: (nextCeiling|ceiling),\s*maxExpansions: options\.maxExpansions \?\? (?:750000|75e4),?\s*\}\)/g
  for (const match of source.matchAll(/let replacement = yield\* routeSurfaceBridge/g)) console.log("CORE_SHORTCUT_CONTEXT:" + source.slice(match.index, match.index + 800))
  console.log("CORE_PATCH_MATCHES:" + JSON.stringify({gate: [...source.matchAll(gate)].length, guard: [...source.matchAll(guard)].length, calls: [...source.matchAll(calls)].length, helper: source.includes("function* routeSurfaceBridgeOnCarriers(")}))
  if ([...source.matchAll(gate)].length !== 1 || [...source.matchAll(guard)].length !== 1 || [...source.matchAll(calls)].length !== 2 || !source.includes("function* routeSurfaceBridgeOnCarriers(")) throw Error("Actual Core bundle does not match the verified source implementation")
  if (mode === "native_shortcuts") source = source.replace(gate, "")
  if (mode === "coupled_bus_shortcuts") source = source.replace(gate, "(!needsGroupedRouting || input.buses?.every(bus => bus.maxLengthSkew === undefined || bus.connectionNames.length < 2 || input.differentialPairs?.some(pair => pair.maxUncoupledLength !== undefined && pair.connectionNames.every(name => bus.connectionNames.includes(name))))) && ")
  source = source.replace(guard, "!connection || !old || (!surfaceBridgeEligible(state.native, connection) && !surfaceCarrierLayers({input: state.native, connection}).length)")
  source = source.replace(calls, (_match, ceiling) => `yield* routeSurfaceBridgeOnCarriers({input: local, connection, options: {maxLength: ${ceiling}, maxExpansions: options.maxExpansions ?? 750000}})`)
} else if (mode !== "current") throw Error("Unknown actual Core control")
writeFileSync(entry, source)
const control = JSON.parse(readFileSync("../results/control.json", "utf8"))
control.solverControl = mode
control.executedCoreBundleHash = createHash("sha256").update(source).digest("hex")
writeFileSync("../results/control.json", JSON.stringify(control, null, 2))
console.log("EXECUTED_CORE_SHORTCUT_CONTROL:" + JSON.stringify(control))
