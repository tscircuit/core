import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { convertSrjToGraphicsObject, type SimpleRouteJson } from "@tscircuit/capacity-autorouter"
import type { AnyCircuitJson } from "circuit-json"
import { getBounds, getSvgFromGraphicsObject, type GraphicsObject } from "graphics-debug"

type RoutingReport = {
  connected: number
  requested: number
  physicalFindings: number
  geometryErrors: number
  status: string
  seconds: number
}

function getBoardGraphics({
  input,
  circuitJson,
  report,
  heading,
}: {
  input: SimpleRouteJson
  circuitJson: AnyCircuitJson[]
  report: RoutingReport
  heading: string
}): GraphicsObject {
  const traces = circuitJson
    .filter((element) => element.type === "pcb_trace")
    .map((trace) => ({
      ...trace,
      connection_name: trace.source_trace_id ?? trace.pcb_trace_id,
    }))
  const graphics = convertSrjToGraphicsObject({ ...input, traces })
  graphics.points = []
  const { minX, maxY } = getBounds(graphics)
  graphics.texts = [
    { x: minX, y: maxY + 5, text: heading, fontSize: 1.1, anchorSide: "center_left" },
    {
      x: minX, y: maxY + 3,
      text: `${report.connected}/${report.requested} DDR signals connected; ${report.physicalFindings} physical findings`,
      fontSize: 0.75, anchorSide: "center_left",
    },
    {
      x: minX, y: maxY + 1.5,
      text: "All copper layers overlaid. Crossings on different layers are not junctions.",
      fontSize: 0.65, anchorSide: "center_left",
    },
  ]
  for (const component of circuitJson.filter((element) => element.type === "pcb_component")) {
    const source = circuitJson.find(
      (element) => element.type === "source_component" &&
        element.source_component_id === component.source_component_id,
    )
    if (source?.type !== "source_component" || !/^U\d+$/.test(source.name)) continue
    graphics.texts.push({
      x: component.center.x,
      y: component.center.y + component.height / 2 + 0.65,
      text: source.name,
      fontSize: 0.7,
      color: "#111827",
    })
  }
  return graphics
}

const [resultsDirectory, outputDirectory] = process.argv.slice(2).map((path) => resolve(path))
const reports = ["base", "head"].map((side) =>
  JSON.parse(readFileSync(`${resultsDirectory}/${side}/public.json`, "utf8")) as RoutingReport,
)
if (reports[0].connected !== 0 || reports[1].connected !== 74 ||
  reports.some((report) => report.physicalFindings !== 0 || report.geometryErrors !== 0)) {
  throw Error("Refuse to export a comparison without the verified native STM32 result")
}
mkdirSync(outputDirectory, { recursive: true })
for (const [index, side] of ["base", "head"].entries()) {
  const directory = `${resultsDirectory}/${side}/stmp157`
  const input = JSON.parse(readFileSync(`${directory}/phase-1-start.srj.json`, "utf8")) as SimpleRouteJson
  const circuitJson = JSON.parse(readFileSync(`${directory}/circuit.json`, "utf8")) as AnyCircuitJson[]
  let heading = "Before: the STM32 coupling request times out"
  if (side === "head") heading = "After: STM32 fully routed with all five pairs coupled"
  const graphics = getBoardGraphics({ input, circuitJson, report: reports[index], heading })
  writeFileSync(`${outputDirectory}/stm32-${side}.svg`, getSvgFromGraphicsObject(graphics, {
    backgroundColor: "white", includeTextLabels: false, svgWidth: 1500, svgHeight: 1300,
  }))
}
writeFileSync(`${outputDirectory}/validation.json`, JSON.stringify({
  provenance: "Fresh public user TSX through the pinned Core packages; unchanged geometry and 120-second budget",
  base: reports[0], head: reports[1],
  coupling: "All five pairs request 0.127 mm gap, at most 7.5 mm uncoupled copper and 0.1 mm pair skew; the prior step requires all five measured checks to pass",
}, null, 2))
