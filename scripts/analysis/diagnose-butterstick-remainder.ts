import { resolve } from "node:path"
import { createHash } from "node:crypto"

const { input } = await Bun.file("private-remainder.json").json()
const { routeLocalSignalDogbones, validateRoutedCopperDrc } = await import(
  Bun.resolveSync("@tscircuit/fanout-solver", resolve("bus"))
)
const hash = (value: unknown): string => createHash("sha256").update(JSON.stringify(value)).digest("hex")
const before = hash(input)
const layers = ["top", ...Array.from({ length: input.layerCount - 2 }, (_, layer) => `inner${layer + 1}`), "bottom"]
const records = []
for (let ordinal = 0; ordinal < input.connections.length; ordinal++) {
  const connection = input.connections[ordinal]
  const attempts = []
  for (const layer of layers) {
    try {
      const request = { ...input, connections: [connection] }
      const output = routeLocalSignalDogbones(request, {
        targetLayers: new Map([[connection.name, layer]]),
        viaDiameter: input.minViaDiameter ?? 0.4,
        viaHoleDiameter: input.minViaHoleDiameter ?? 0.2,
        traceWidth: connection.nominalTraceWidth ?? input.minTraceWidth,
        clearance: input.minTraceToPadEdgeClearance,
        holeToHoleClearance: input.minHoleToHoleSpacing ?? 0.1,
        boardEdgeClearance: input.minTraceToBoardEdgeClearance ?? 0.2,
      })
      const drc = validateRoutedCopperDrc({
        inputSrj: request,
        routedSrj: { ...request, traces: [...input.traces, ...output.traces] },
        clearance: input.minTraceToPadEdgeClearance,
      })
      attempts.push({ layer, escapes: output.traces.length, findings: drc.issues.length })
    } catch (error) {
      attempts.push({ layer, error: String(error).replace(/(?:source|pcb)_[A-Za-z0-9_]+/g, "ID") })
    }
  }
  records.push({ ordinal, terminals: connection.pointsToConnect.length, attempts })
}
console.log("BUTTERSTICK_REMAINDER_ACCESS:" + JSON.stringify({ inputHash: before, requested: input.connections.length, fixed: input.traces.length, inputUnchanged: before === hash(input), records }))
if (before !== hash(input)) throw Error("Diagnostic mutated the captured request")
