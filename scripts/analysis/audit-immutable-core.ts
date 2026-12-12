import {readFileSync,writeFileSync} from "node:fs"
import {measureSignalPath} from "../../../measurement/lib/measure-signal-path.ts"
import {pairCouplingReports} from "../../../measurement/lib/pair-coupling.ts"
const outputDirectory=process.argv[2]??"../results/head"
const row=JSON.parse(readFileSync(`${outputDirectory}/public.json`,"utf8"))
const circuit=JSON.parse(readFileSync(`${outputDirectory}/h616/circuit.json`,"utf8"))
const input=JSON.parse(readFileSync(`${outputDirectory}/h616/phase-1-start.srj.json`,"utf8"))
const traces=circuit.filter(t=>t.type==="pcb_trace")
const parent=new Map<string,string>()
function find(id:string):string {
 const root=parent.get(id)
 if(!root){parent.set(id,id);return id}
 if(root===id)return id
 const canonical=find(root);parent.set(id,canonical);return canonical
}
for(const source of circuit.filter(t=>t.type==="source_trace")) {
 for(const id of [...source.connected_source_port_ids??[],...source.connected_source_net_ids??[]]) {
  const other=find(id);parent.set(other,find(source.source_trace_id))
 }
}
const pairNames=new Map<string,string>()
for(const pair of input.differentialPairs??[])for(const name of pair.connectionNames){
 const connection=input.connections.find(c=>c.name===name)
 pairNames.set(find(connection.source_trace_id??name),name)
}
const aliases=traces.map(t=>{
 const name=pairNames.get(find(t.source_trace_id??t.connection_name??""))
 return name?{...t,source_trace_id:name,connection_name:name}:t
})
const summarize=(copper)=>pairCouplingReports(input,copper).map(p=>({name:p.pairId,matched:p.matched,uncoupled:p.conductors.map(c=>c.uncoupledLengthMm)}))
const hard=row.constraints.filter(c=>(c.severity??"error")==="error")
const clockPair=input.differentialPairs.at(-1)
const fullClockLengths=clockPair.connectionNames.map(name=>{const c=input.connections.find(c=>c.name===name);return measureSignalPath({input,traces:aliases,connectionName:name,from:c.pointsToConnect[0],to:c.pointsToConnect[1]})})
const fullClockSkew=fullClockLengths.some(n=>n===null)?null:Math.abs(fullClockLengths[0]-fullClockLengths[1])
const record={fullClockLengths,fullClockSkew,control:process.env.CONTROL,connected:row.connected,requested:row.requested,physicalFindings:row.physicalFindings,seconds:row.seconds,copperHash:row.copperHash,hardMet:hard.filter(c=>c.status==="met").length,hardTotal:hard.length,clock:hard.find(c=>c.name.includes("clock pair")),declaredCoupling:summarize(traces),wholeNetCoupling:summarize(aliases)}
writeFileSync("../results/clock-audit.json",JSON.stringify(record,null,2))
console.log("VERTEX_CLOCK_AUDIT:"+JSON.stringify(record))

if(process.env.CONTROL==="immutable_net" && (row.status!=="passed"||row.connected!==53||row.physicalFindings!==0||hard.some(c=>c.status!=="met")||record.declaredCoupling.length!==3||record.declaredCoupling.some(p=>!p.matched)||fullClockSkew===null||fullClockSkew>clockPair.lengthTolerance+1e-6))throw Error("Final Core clock and declared path acceptance failed")
