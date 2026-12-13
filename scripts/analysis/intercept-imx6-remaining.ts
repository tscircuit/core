import { summarizeHardPaths } from "./summarize-imx6-hard-paths.ts"
import { summarizeTerminalBoundaries } from "./summarize-imx6-terminal-boundaries.ts"
import { summarizePendingEscape } from "./summarize-imx6-pending-escape.ts"
import { summarizeDetailedFailure } from "./summarize-imx6-detailed-failure.ts"
import { summarizeStaticCut } from "./summarize-imx6-static-cut.ts"
import { createHash } from "node:crypto"
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { AutoroutingPipelineSolver9_PreloadedTraceGraph } from "../../../autorouter/lib/autorouter-pipelines/AutoroutingPipeline9_PreloadedTraceGraph/AutoroutingPipelineSolver9_PreloadedTraceGraph.ts"

const root = "../capture/head/imx6"
const inputBytes = readFileSync(`${root}/phase-2-start.srj.json`)
const input = JSON.parse(inputBytes.toString())
const progress = JSON.parse(readFileSync(`${root}/progress.json`, "utf8"))
const remaining = progress.phases.find((phase) => phase.phase === "REMAINING")
const budgetMs = 120_000 - remaining.startedMs
const pipeline = new AutoroutingPipelineSolver9_PreloadedTraceGraph(input, { cacheProvider: null })
const started = performance.now()
let stage = -1
mkdirSync("../diagnostics", { recursive: true })
while (!pipeline.solved && !pipeline.failed && performance.now() - started < budgetMs) {
  if (stage !== pipeline.currentPipelineStepIndex) {
    stage = pipeline.currentPipelineStepIndex
    console.log("IMX6_STAGE:" + JSON.stringify({ stage: pipeline.pipelineDef[stage]?.solverName, seconds: (performance.now() - started) / 1000, iterations: pipeline.iterations }))
  }
  pipeline.step()
}
const pairs = pipeline.netToPointPairsSolver?.newConnections
const pathing = pipeline.portPointPathingSolver as any
const tiny = pathing?.tinyPipelineSolver
const child = tiny?.getSolver?.("solveGraph")
const record = {
  inputSha256: createHash("sha256").update(inputBytes).digest("hex"),
  budgetMs,
  seconds: (performance.now() - started) / 1000,
  solved: pipeline.solved,
  failed: pipeline.failed,
  error: pipeline.error,
  phase: pipeline.pipelineDef[pipeline.currentPipelineStepIndex]?.solverName,
  pairs: pairs?.map((connection) => ({ name: connection.name, roots: connection.__rootConnectionNames, points: connection.pointsToConnect })),
  pathingStats: pathing?.stats,
  tinyKeys: tiny && Object.keys(tiny),
  tinyStats: tiny?.stats,
  childKeys: child && Object.keys(child),
  childStats: child?.stats,
  childError: child?.error,
}
writeFileSync("../diagnostics/remaining.json", JSON.stringify(record))
const scalars = (value) => Object.fromEntries(Object.entries(value ?? {}).filter(([, item]) => typeof item === "number" || typeof item === "boolean"))
console.log("IMX6_SAFE_DIAGNOSTIC:" + JSON.stringify({
  inputSha256: record.inputSha256,
  solved: record.solved,
  failed: record.failed,
  seconds: record.seconds,
  phase: record.phase,
  pairCount: pairs?.length,
  capacityNodeCount: pipeline.capacityNodes?.length,
  bgaEscapeAttempted: pipeline.highDensityRouteSolver?.bgaEscapeAttempt !== undefined,
  highDensityStats: scalars(pipeline.highDensityRouteSolver?.stats),
  multilayerPointCount: pairs?.flatMap(c => c.pointsToConnect).filter(p => p.layers?.length > 1).length,
  pathingStats: scalars(record.pathingStats),
  tinyStats: scalars(record.tinyStats),
  childStats: scalars(record.childStats),
  pipelineIterations: pipeline.iterations,
  childIterations: child?.iterations,
  childMaxIterations: child?.MAX_ITERATIONS,
  childRouteCount: child?.problem?.routeCount,
  childFixedRouteCount: child?.problem?.routeIsFixed && [...child.problem.routeIsFixed].filter(x => x === 1).length,
  childNeverSuccessful: child?.getNeverSuccessfullyRoutedRoutes?.().length,
  childUnroutedCount: child?.state?.unroutedRoutes?.length,
  childAttemptedCount: child?.routeAttemptCountByRouteId && [...child.routeAttemptCountByRouteId].filter(x => x > 0).length,
  errorKinds: ["static", "disconnected", "incomplete", "invalid", "missing", "region", "fixed", "contiguous", "same", "empty", "duplicate", "crossing", "fully", "route", "starting", "next", "reservation", "congestion", "budget", "exhaust", "iteration", "candidate", "failed", "all", "path"].filter(term => String(pipeline.error).toLowerCase().includes(term)),
  childErrorKinds: ["static", "disconnected", "incomplete", "invalid", "missing", "region", "fixed", "contiguous", "same", "empty", "duplicate", "crossing", "fully", "route", "starting", "next", "reservation", "congestion", "budget", "exhaust", "iteration", "candidate", "failed", "all", "path"].filter(term => String(child?.error).toLowerCase().includes(term)),
  errorSignature: createHash("sha256").update(String(pipeline.error)).digest("hex"),
  cut: summarizeStaticCut(child),
  hardPaths: summarizeHardPaths(child),
  terminalBoundaries: summarizeTerminalBoundaries(pipeline, child),
  pendingEscape: summarizePendingEscape(pipeline, child),
  detailedFailure: summarizeDetailedFailure(pipeline),
}))
if (tiny?.input) writeFileSync("../diagnostics/tiny-input.json", JSON.stringify(tiny.input))
if (pipeline.solved) writeFileSync("../diagnostics/output.srj.json", JSON.stringify(pipeline.getOutputSimpleRouteJson()))
