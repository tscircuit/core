import {readFileSync,writeFileSync,mkdirSync} from "node:fs"
import {createHash} from "node:crypto"
import {AutoroutingPipelineSolver9_PreloadedTraceGraph} from "../../../autorouter/lib/autorouter-pipelines/AutoroutingPipeline9_PreloadedTraceGraph/AutoroutingPipelineSolver9_PreloadedTraceGraph.ts"
import {measureClockCopper} from "./measure-clock-copper.ts"
const input=JSON.parse(readFileSync("../capture/head/h616/phase-2-start.srj.json","utf8"))
const original=JSON.stringify(input)
const solver=new AutoroutingPipelineSolver9_PreloadedTraceGraph(input,{cacheProvider:null})
const start=performance.now();let stage=-1;let simplifyState="";let captured=false;let lastMerger:any=null
while(!solver.solved&&!solver.failed&&performance.now()-start<120000){
 if(stage!==solver.currentPipelineStepIndex){stage=solver.currentPipelineStepIndex;
 if(solver.highDensityRouteSolver?.solved){
  try {const traces=[...input.traces,...solver.getNewTracesBeforePowerExpansion()];console.log("CLOCK_AT_STAGE:"+JSON.stringify({stage:solver.pipelineDef[stage]?.solverName,measurements:measureClockCopper(traces)}))}
  catch(error){console.log("CLOCK_STAGE_NOT_READY:"+String(error))}
 }
 console.log("REPLAY_STAGE:"+JSON.stringify({control:process.env.CONTROL,stage:solver.pipelineDef[stage]?.solverName,seconds:(performance.now()-start)/1000,iterations:solver.iterations}))}
 const simplifier=solver.traceSimplificationSolver as any
 if(simplifier){
  if(!captured && process.env.CONTROL === "base"){
   captured=true
   const config=simplifier.simplificationConfig
   const ids=new Set<string>()
   for(const route of [...config.hdRoutes,...config.otherHdRoutes??[]]){ids.add(route.connectionName);if(route.rootConnectionName)ids.add(route.rootConnectionName)}
   for(const obstacle of config.obstacles)for(const id of obstacle.connectedTo)ids.add(id)
   const nets:Record<string,string[]>={}
   for(const id of ids){const net=config.connMap.getNetConnectedToId(id)??id;(nets[net]??=[]).push(id)}
   const fixture={...config,connMap:undefined,netByConnectionName:config.netByConnectionName?[...config.netByConnectionName]:undefined,nets}
   const bytes=Buffer.from(JSON.stringify(fixture))
   const compressed=Bun.gzipSync(bytes)
   console.log("SIMPLIFIER_INPUT_EXPORT:"+JSON.stringify({sha256:createHash("sha256").update(bytes).digest("hex"),gzipBase64:Buffer.from(compressed).toString("base64")}))
  }
  const merger=simplifier.currentPhase==="via_merging"?simplifier.activeSubSolver:null
  if(merger && merger!==lastMerger){
   lastMerger=merger
   const all=[...merger.mergedViaHdRoutes,...merger.input.otherHdRoutes??[]]
   console.log("PLANNED_VIA_MERGES:"+JSON.stringify(merger.getOffendingViaGroupsBatch().map(g=>({keep:{x:g.keep.x,y:g.keep.y,mutable:g.keep.mutable,name:all[g.keep.routeIndex]?.connectionName},remove:g.remove.map(v=>({x:v.x,y:v.y,name:all[v.routeIndex]?.connectionName,distance:Math.hypot(g.keep.x-v.x,g.keep.y-v.y),overlapDistance:(g.keep.diameter+v.diameter)/2}))}))))
  }
  const nextState=simplifier.currentPhase+":"+simplifier.simplificationPipelineLoops
  if(nextState!==simplifyState){
   simplifyState=nextState
   try{console.log("CLOCK_AT_SIMPLIFIER_PHASE:"+JSON.stringify({phase:nextState,measurements:measureClockCopper([...input.traces,...solver.getNewTracesBeforePowerExpansion()])}))}catch(error){console.log("CLOCK_SUBPHASE_NOT_READY:"+String(error))}
  }
 }
 solver.step()
}
const newConnections=solver.netToPointPairsSolver?.newConnections.map(c=>({name:c.name,roots:c.__rootConnectionNames,points:c.pointsToConnect}))
const record={control:process.env.CONTROL,sourceInputHash:createHash("sha256").update(original).digest("hex"),solved:solver.solved,failed:solver.failed,error:solver.error,seconds:(performance.now()-start)/1000,iterations:solver.iterations,stage:solver.pipelineDef[solver.currentPipelineStepIndex]?.solverName,newConnections}
console.log("REPLAY_RESULT:"+JSON.stringify(record))
mkdirSync("../replay",{recursive:true});writeFileSync("../replay/record.json",JSON.stringify(record,null,2))
if(solver.solved){writeFileSync("../replay/output.srj.json",JSON.stringify(solver.getOutputSimpleRouteJson()))}
