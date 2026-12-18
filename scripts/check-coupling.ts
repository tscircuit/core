import { existsSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { pairCouplingReports } from "../bus/lib/pair-coupling"
import type { SimpleRouteJson, Trace } from "../bus/lib/types"

const directory = process.argv[2]
const inputPath = resolve(directory, "phase-1-start.srj.json")
const circuitPath = resolve(directory, "circuit.json")
if (!existsSync(inputPath) || !existsSync(circuitPath)) {
  console.log(JSON.stringify({ available: false }))
  process.exit(0)
}
const input: SimpleRouteJson = JSON.parse(readFileSync(inputPath, "utf8"))
const traces: Trace[] = JSON.parse(readFileSync(circuitPath, "utf8")).filter(
  (element: { type: string }) => element.type === "pcb_trace",
)
const timingPairs = input.differentialPairs?.filter(
  (pair) => pair.maxUncoupledLength !== undefined,
) ?? []
const coupling = pairCouplingReports(
  { ...input, traces: [], differentialPairs: timingPairs },
  traces,
)
console.log(JSON.stringify({
  available: true,
  pairs: coupling.map(({ matched, conductors, maxUncoupledLengthMm }) => ({
    matched,
    limitMm: maxUncoupledLengthMm,
    uncoupledMm: conductors.map((conductor) => conductor.uncoupledLengthMm),
    lengthsMm: conductors.map((conductor) => conductor.totalLengthMm),
  })),
}))
