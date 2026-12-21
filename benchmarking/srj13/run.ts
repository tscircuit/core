import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { Circuit } from "../../index"

const [sample, outputDirectory] = process.argv.slice(2)
if (
  ![
    "04",
    "18",
    "19",
    "20",
    "23",
    "24",
    "25",
    "26",
    "29",
    "30",
    "41",
    "46",
    "47",
    "48",
    "50",
  ].includes(sample) ||
  !outputDirectory
) {
  throw new Error("Expected an SRJ13 sample number and output directory")
}

const directory = join(outputDirectory, sample)
mkdirSync(directory, { recursive: true })
const save = (name: string, data: unknown): void => {
  writeFileSync(join(directory, `${name}.json`), JSON.stringify(data))
}

const Sample = (await import(`./example-${sample}.circuit.tsx`)).default
const circuit = new Circuit()
const start = performance.now()
function report(event: string, details: Record<string, unknown>): void {
  console.log(
    JSON.stringify({
      event,
      seconds: Math.round(performance.now() - start) / 1000,
      peakMiB: Math.round(process.resourceUsage().maxRSS / 1024),
      ...details,
    }),
  )
}

let stage = 0
let lastPhase: unknown
let lastUpdate = 0
circuit.on("autorouting:start", (event) => {
  stage++
  save(`stage-${stage}-input`, event.simpleRouteJson)
  save(`stage-${stage}-board`, circuit.getCircuitJson())
  report("start", {
    stage,
    solver: event.solverName,
    connections: event.connectionCount,
    obstacles: event.obstacleCount,
    preloaded: event.previousTraceCount,
  })
})
circuit.on("autorouting:progress", (event) => {
  let phase: unknown
  if ("phase" in event) phase = event.phase
  if (phase === lastPhase && performance.now() - lastUpdate < 5000) return
  lastUpdate = performance.now()
  lastPhase = phase
  report("progress", { stage, phase, progress: event.progress })
})
circuit.on("autorouting:end", (event) => {
  save(`stage-${stage}-output`, event.simpleRouteJson)
  report("end", { stage, traces: event.simpleRouteJson.traces?.length })
})
circuit.on("autorouting:error", (event) => {
  report("error", { stage, message: event.error?.message })
})

circuit.add(Sample())
await circuit.renderUntilSettled()
const board = circuit.getCircuitJson()
save("board", board)
report("settled", {
  traces: board.filter((e) => e.type === "pcb_trace").length,
  errors: board.filter((e) => e.type.endsWith("_error")).length,
})
