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
const benchmark='./.runtime/head/node_modules/@tscircuit/core-ddr-benchmark'
const {getNetSourceTraces}=await import(`${process.cwd()}/${benchmark}/scripts/connectivity.ts`)
const {createCopperPathMeasurer}=await import(`${process.cwd()}/${benchmark}/scripts/path-length.ts`)
const sourceTraces=final.filter(t=>t.type==='source_trace')
for(const connectionName of original.differentialPairs[2].connectionNames) {
 const connection=original.connections.find(c=>c.name===connectionName)
 const named=sourceTraces.find(t=>t.source_trace_id===connection.source_trace_id)
 const net=final.find(t=>t.type==='source_net'&&t.subcircuit_connectivity_map_key===named.subcircuit_connectivity_map_key)
 const members=getNetSourceTraces({net,traces:sourceTraces})
 const ids=new Set(members.map(t=>t.source_trace_id));ids.add(net.source_net_id)
 const portIds=new Set(members.flatMap(t=>t.connected_source_port_ids))
 const ports=new Map(final.filter(t=>t.type==='pcb_port'&&portIds.has(t.source_port_id)).map(t=>[t.source_port_id,t]))
 for(const [stage,copper] of [['before_remaining',starts[1].input.traces],['after_remaining',traces]]) {
  const owned=copper.filter(t=>ids.has(t.source_trace_id ?? t.connection_name))
  const measure=createCopperPathMeasurer(owned,ports,final.filter(t=>t.type==='pcb_via'))
  console.log('H616_ELECTRICAL_CLOCK_PATH:'+JSON.stringify({stage,leg:connectionName,net:net.name,traces:owned.length,ports:portIds.size,from:named.connected_source_port_ids[0],to:named.connected_source_port_ids[1],length:measure(...named.connected_source_port_ids)}))
 }
}
