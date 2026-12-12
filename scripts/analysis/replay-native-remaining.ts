import {readFileSync,writeFileSync,mkdirSync} from "node:fs"
import {createHash} from "node:crypto"
import {AutoroutingPipelineSolver9_PreloadedTraceGraph} from "../../../autorouter/lib/autorouter-pipelines/AutoroutingPipeline9_PreloadedTraceGraph/AutoroutingPipelineSolver9_PreloadedTraceGraph.ts"
const circuit=process.env.CIRCUIT??"imx6"
const input=JSON.parse(readFileSync(`../capture/head/${circuit}/phase-2-start.srj.json`,"utf8"))
const original=JSON.stringify(input)
const solver=new AutoroutingPipelineSolver9_PreloadedTraceGraph(input,{cacheProvider:null})
const start=performance.now();let stage=-1
while(!solver.solved&&!solver.failed&&performance.now()-start<120000){
 if(stage!==solver.currentPipelineStepIndex){stage=solver.currentPipelineStepIndex;console.log("REPLAY_STAGE:"+JSON.stringify({control:process.env.CONTROL,stage:solver.pipelineDef[stage]?.solverName,seconds:(performance.now()-start)/1000,iterations:solver.iterations}))}
 solver.step()
}
const newConnections=solver.netToPointPairsSolver?.newConnections.map(c=>({name:c.name,roots:c.__rootConnectionNames,points:c.pointsToConnect}))
const record={control:process.env.CONTROL,sourceInputHash:createHash("sha256").update(original).digest("hex"),solved:solver.solved,failed:solver.failed,error:solver.error,seconds:(performance.now()-start)/1000,iterations:solver.iterations,stage:solver.pipelineDef[solver.currentPipelineStepIndex]?.solverName,connectionCount:newConnections?.length}
console.log("REPLAY_RESULT:"+JSON.stringify(record))
mkdirSync("../replay",{recursive:true});writeFileSync("../replay/record.json",JSON.stringify(record,null,2))
if(solver.solved){writeFileSync("../replay/output.srj.json",JSON.stringify(solver.getOutputSimpleRouteJson()))}
