import {readFileSync,readdirSync} from 'node:fs'
import {pairLengthReports,busLengthReports} from '../../../bus/lib/route-lengths.ts'
import {pairCouplingReports} from '../../../bus/lib/pair-coupling.ts'
import {measureSignalPath} from '../../../bus/lib/measure-signal-path.ts'
const dir='../results/head/h616'
const final=JSON.parse(readFileSync(`${dir}/circuit.json`,'utf8'))
const traces=final.filter(t=>t.type==='pcb_trace')
const files=readdirSync(dir).filter(n=>n.includes('start')&&n.endsWith('.json'))
console.log('H616_PHASE_FILES:'+JSON.stringify(files))
const starts=files.map(name=>({name,input:JSON.parse(readFileSync(`${dir}/${name}`,'utf8'))}))
const original=starts.find(p=>p.input.differentialPairs?.length===3)?.input
if(!original)throw Error('Original pair input missing')
for(const {name,input} of starts) {
 console.log('H616_PHASE_PAIR_AUDIT:'+JSON.stringify({name,connections:input.connections.length,suppliedTraceCount:input.traces?.length??0,pairs:pairLengthReports(original,input.traces??[]),coupling:pairCouplingReports(original,input.traces??[])}))
}
const measurements=original.differentialPairs.map(pair=>({
 names:pair.connectionNames,
 limit:pair.lengthTolerance,
 lengths:pair.connectionNames.map(name=>{
 const connection=original.connections.find(c=>c.name===name)
 const measure=measureSignalPath({input:original,traces,connectionName:name,from:connection.pointsToConnect[0],to:connection.pointsToConnect[1]})
 return {name,source:connection.source_trace_id,length:measure}
 })
}))
console.log('H616_FINAL_PAIR_AUDIT:'+JSON.stringify({measurements,buses:busLengthReports(original,traces),pairs:pairLengthReports(original,traces),coupling:pairCouplingReports(original,traces)}))
