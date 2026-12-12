import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {BusLanesPipelineSolver} from '../../../bus/lib/bus-lanes-pipeline-solver.ts'
import {busLengthReports,pairLengthReports} from '../../../bus/lib/route-lengths.ts'
import {pairCouplingReports} from '../../../bus/lib/pair-coupling.ts'
const [path,id]=process.argv.slice(2)
const bytes=readFileSync(path),{input,options}=JSON.parse(bytes.toString())
const solver=new BusLanesPipelineSolver(input,options)
const started=performance.now();let last=started
while(!solver.solved&&!solver.failed&&performance.now()-started<120000){
 solver.step()
 if(performance.now()-last>10000){last=performance.now();console.log('PROFILE:'+JSON.stringify({id,seconds:(last-started)/1000,phase:solver.phase,childPhase:solver.child?.phase,iterations:solver.iterations,strategy:solver.stats.carrierStrategy}))}
}
console.log('BUS_ABLATION:'+JSON.stringify({id,variant:process.env.VARIANT,inputHash:createHash('sha256').update(bytes).digest('hex'),solved:solver.solved,failed:solver.failed,error:solver.error?.replace(/(?:source|pcb)_[A-Za-z0-9_]+/g,'ID'),seconds:(performance.now()-started)/1000,phase:solver.phase,childPhase:solver.child?.phase,strategy:solver.stats.carrierStrategy,connections:input.connections.length,traces:solver.traces.length,copperHash:createHash("sha256").update(JSON.stringify(solver.traces)).digest("hex"),coupling:pairCouplingReports(input,solver.traces).map(pair=>({matched:pair.matched,uncoupled:pair.conductors.map(c=>c.uncoupledLengthMm)})),goals:busLengthReports(input,solver.traces).filter(g=>g.toleranceMm!==null).map(g=>({matched:g.matched,skew:g.skewMm,limit:g.toleranceMm})),pairs:pairLengthReports(input,solver.traces).map(g=>({matched:g.matched,skew:g.skewMm,limit:g.toleranceMm}))}))
