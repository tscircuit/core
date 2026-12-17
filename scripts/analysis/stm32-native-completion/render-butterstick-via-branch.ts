import { readFileSync, writeFileSync, mkdirSync } from "node:fs"
import { resolve } from "node:path"
import { Resvg } from "@resvg/resvg-js"
import { getSvgFromGraphicsObject, type GraphicsObject } from "graphics-debug"
import type { AnyCircuitJson, PcbTrace, PcbVia } from "circuit-json"

const [resultDir, outputDir] = process.argv.slice(2).map((path) => resolve(path))
const side = process.env.SIDE!
const verification = JSON.parse(readFileSync(`${resultDir}/public.json`, "utf8"))
if (verification.connected !== 55 || verification.requested !== 55 ||
    verification.physicalFindings !== 0 || verification.geometryErrors !== 0)
  throw Error("Expected validated completed ButterStick copper")
const copper: AnyCircuitJson[] = JSON.parse(readFileSync(`${resultDir}/butterstick/circuit.json`, "utf8"))
const id = "multi_terminal_1_bga_source_net_34_0"
const trace = copper.find((entry): entry is PcbTrace => entry.type === "pcb_trace" && entry.pcb_trace_id === id)
if (!trace) throw Error("Expected the same captured ButterStick branch")
const net = copper.find((entry) => entry.type === "source_net" && entry.source_net_id === trace.source_trace_id)
const signal = net?.type === "source_net" ? net.name : trace.source_trace_id
const points = trace.route.filter((point) => point.route_type === "wire")
const vias = copper.filter((entry): entry is PcbVia => entry.type === "pcb_via" && entry.pcb_trace_id === id)
const first = points[0]!, last = points.at(-1)!
const endpointKey = JSON.stringify([first, last].map(({x,y,layer})=>[x,y,layer]).sort())
const layerColors: Record<string,string> = {top:"#b91c1c",inner1:"#0e7490",inner2:"#166534",inner3:"#9333ea",inner4:"#0369a1",inner5:"#9a3412",inner6:"#3f6212",bottom:"#2563eb"}
const minX = Math.min(first.x,last.x)-3, maxX = Math.max(first.x,last.x)+3
const minY = Math.min(first.y,last.y)-3, maxY = Math.max(first.y,last.y)+3
const lines: NonNullable<GraphicsObject["lines"]> = []
const usedLayers = new Set<string>()
for(let index=1;index<points.length;index++) {
  const start=points[index-1]!,end=points[index]!
  if(start.layer!==end.layer || (start.x===end.x && start.y===end.y)) continue
  usedLayers.add(start.layer)
  lines.push({points:[start,end],strokeWidth:start.width,strokeColor:layerColors[start.layer],label:start.layer})
}
const pads = copper.filter(entry=>entry.type==="pcb_smtpad" && (entry.layer===first.layer || entry.layer===last.layer) && entry.x>=minX && entry.x<=maxX && entry.y>=minY && entry.y<=maxY)
const boxes: NonNullable<GraphicsObject["rects"]> = []
for (const pad of pads) {
  if (pad.type !== "pcb_smtpad") continue
  const width = "width" in pad ? pad.width : 2*pad.radius
  const height = "height" in pad ? pad.height : 2*pad.radius
  boxes.push({center:{x:pad.x,y:pad.y},width,height,fill:"#e2e8f0",stroke:"#94a3b8"})
}
const label = side === "span" ? "Layer-aware via cost" : "Current routing"
const graphics: GraphicsObject = {
  coordinateSystem: "cartesian",
  rects: boxes,
  lines,
  circles: vias.map(via=>({center:{x:via.x,y:via.y},radius:via.outer_diameter/2,fill:"#f59e0b",stroke:"#78350f"})),
  texts: [
    {x:minX,y:maxY+1.3,text:`ButterStick · ${signal} · ${vias.length} vias`,fontSize:0.5,anchorSide:"center_left"},
    {x:minX,y:maxY+0.65,text:`${label} · amber dots are drill sites`,fontSize:0.36,anchorSide:"center_left"},
    ...[...usedLayers].sort().map((layer,i)=>({x:minX+2*i,y:minY-0.5,text:layer,fontSize:0.34,color:layerColors[layer],anchorSide:"center_left" as const})),
  ],
}
const svg = getSvgFromGraphicsObject(graphics,{backgroundColor:"white",svgWidth:1100,svgHeight:550})
mkdirSync(outputDir,{recursive:true})
writeFileSync(`${outputDir}/${side}.svg`,svg)
writeFileSync(`${outputDir}/${side}.png`,new Resvg(svg,{fitTo:{mode:"width",value:1100}}).render().asPng())
writeFileSync(`${outputDir}/${side}.json`,JSON.stringify({signal,viaCount:vias.length,endpointKey,hash:verification.copperHash,layers:[...usedLayers]},null,2))
console.log("BUTTERSTICK_VIA_CROP:"+JSON.stringify({signal,viaCount:vias.length,hash:verification.copperHash,layers:[...usedLayers]}))
