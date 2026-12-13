import { readFileSync } from "node:fs"
import { gunzipSync } from "node:zlib"
import type { GraphicsObject } from "graphics-debug"
import { AutoroutingPipelineSolver9_PreloadedTraceGraph } from "lib/autorouter-pipelines/AutoroutingPipeline9_PreloadedTraceGraph/AutoroutingPipelineSolver9_PreloadedTraceGraph"
import type { SimpleRouteJson } from "lib/types/srj-types"
import { convertSrjToGraphicsObject } from "lib/utils/convertSrjToGraphicsObject"

export function getOrangeCrabClearanceStageGraphics(): GraphicsObject {
  const input: SimpleRouteJson = JSON.parse(
    gunzipSync(
      Uint8Array.from(
        readFileSync(
          new URL(
            "./assets/orangecrab-native-remaining.srj.json.gz",
            import.meta.url,
          ),
        ),
      ),
    ).toString("utf8"),
  )
  const pipeline = new AutoroutingPipelineSolver9_PreloadedTraceGraph(
    input,
  )
  while (!pipeline.solved && !pipeline.failed) {
    pipeline.step()
    if (!pipeline.highDensityStitchSolver?.solved) continue
    return convertSrjToGraphicsObject({
      ...input,
      traces: [
        ...pipeline.getUpdatedPreloadedTraces(),
        ...pipeline.getNewTracesBeforePowerExpansion(),
      ],
    })
  }
  throw new Error("OrangeCrab did not complete high-density route stitching")
}
