import {createHash} from "node:crypto"
import {resolve} from "node:path"
const root=process.env.GITHUB_WORKSPACE??process.cwd()
const capturePath=resolve(root,"private-remainder.json")
if(!await Bun.file(capturePath).exists()){
 console.log("ACTUAL_REMAINDER_DIAGNOSTIC:"+JSON.stringify({captured:false}))
 process.exit(0)
}
const {input,options}=await Bun.file(capturePath).json()
const {AutoroutingPipelineSolver9_PreloadedTraceGraph:Pipeline}=await import(resolve(root,"autorouter/lib/autorouter-pipelines/AutoroutingPipeline9_PreloadedTraceGraph/AutoroutingPipelineSolver9_PreloadedTraceGraph.ts"))
const geometric=(traces:any[])=>traces.toSorted((a,b)=>a.pcb_trace_id.localeCompare(b.pcb_trace_id)).map(t=>[t.pcb_trace_id,t.connection_name,t.route.map(p=>[p.route_type,p.x,p.y,p.layer??null,p.width??null,p.from_layer??null,p.to_layer??null,p.via_diameter??null,p.via_hole_diameter??null])])
const hash=(value:any)=>createHash("sha256").update(JSON.stringify(value)).digest("hex")
const before=hash(input)
const solver=new Pipeline(input,{...options,cacheProvider:null})
const start=performance.now(),events=[];let phase="",steps=0
while(!solver.solved&&!solver.failed&&performance.now()-start<120000){
 solver.step();steps++
 if(steps%1024===0||solver.solved||solver.failed){const current=solver.getCurrentPhase();if(current!==phase){phase=current;events.push({phase,seconds:(performance.now()-start)/1000})}}
}
const audit={connectedPaths:0,requestedPaths:input.connections.reduce((n,c)=>n+c.pointsToConnect.length-1,0),physicalFindings:null,lockedRetained:false}
if(solver.solved){
 const busInput=await Bun.file(resolve(root,"private-bus-input.json")).json()
 const output=solver.getOutputSimpleRouteJson()
 const {getConnectivityMapFromSimpleRouteJson}=await import(resolve(root,"autorouter/lib/utils/getConnectivityMapFromSimpleRouteJson.ts"))
 const {measureSignalPath}=await import(resolve(root,"bus/lib/measure-signal-path.ts"))
 const {validateRoutedCopperDrc}=await import(resolve(root,"bus/node_modules/@tscircuit/fanout-solver/lib/validate-routed-copper-drc.ts"))
 const union={...input,connections:[...busInput.connections,...input.connections]}
 const cmap=getConnectivityMapFromSimpleRouteJson(union)
 const roots=new Map(union.connections.map(c=>[cmap.getNetConnectedToId(c.name),c.name]))
 const traces=output.traces.map(trace=>({...trace,connection_name:roots.get(cmap.getNetConnectedToId(trace.connection_name))??trace.connection_name}))
 const drc=validateRoutedCopperDrc({inputSrj:union,routedSrj:{...union,traces},clearance:input.minTraceToPadEdgeClearance,allowBlindAndBuriedVias:false})
 audit.connectedPaths=input.connections.flatMap(c=>c.pointsToConnect.slice(1).map(to=>measureSignalPath({input:union,traces,connectionName:c.name,from:c.pointsToConnect[0],to}))).filter(length=>length!==null).length
 audit.physicalFindings=drc.issues.length
 audit.lockedRetained=input.traces.filter(t=>t.isFixed).every(t=>output.traces.some(out=>out.pcb_trace_id===t.pcb_trace_id&&JSON.stringify(out.route)===JSON.stringify(t.route)))
}
const report={diagnosticOnly:true,changesBenchmarkTimeout:false,captured:true,requestedConnections:input.connections.length,preloadedPaths:input.traces.length,fixedPaths:input.traces.filter(t=>t.isFixed).length,preloadedGeometryHash:hash(geometric(input.traces)),inputHash:before,inputUnchanged:before===hash(input),solved:solver.solved,failed:solver.failed,error:String(solver.error??"").replace(/(?:source|pcb)_[A-Za-z0-9_]+/g,"ID"),seconds:(performance.now()-start)/1000,events,audit,ready:false}
console.log("ACTUAL_REMAINDER_DIAGNOSTIC:"+JSON.stringify(report))
await Bun.write(resolve(root,"private-actual-remainder-diagnostic.json"),JSON.stringify(report,null,2))
