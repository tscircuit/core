import {readFileSync} from "node:fs"
import {pairCouplingReports} from "../../../measurement/lib/pair-coupling.ts"
import {measureSignalPath} from "../../../measurement/lib/measure-signal-path.ts"
const input=JSON.parse(readFileSync("../capture/head/h616/phase-1-start.srj.json","utf8"))
const final=JSON.parse(readFileSync("../capture/head/h616/circuit.json","utf8"))
const parent=new Map<string,string>()
function find(id:string):string {const root=parent.get(id);if(!root){parent.set(id,id);return id};if(root===id)return id;const r=find(root);parent.set(id,r);return r}
for(const source of final.filter(t=>t.type==="source_trace"))for(const id of [...source.connected_source_port_ids??[],...source.connected_source_net_ids??[]])parent.set(find(id),find(source.source_trace_id))
const aliases=new Map<string,string>()
for(const pair of input.differentialPairs)for(const name of pair.connectionNames){const c=input.connections.find(c=>c.name===name);aliases.set(find(c.source_trace_id??name),name)}

export function measureClockCopper(copper) {
const traces=copper.map(t=>{const name=aliases.get(find(t.source_trace_id??t.connection_name??""));return name?{...t,source_trace_id:name,connection_name:name}:t})
const clock=input.differentialPairs.at(-1)
const lengths=clock.connectionNames.map(name=>{const c=input.connections.find(c=>c.name===name);return measureSignalPath({input,traces,connectionName:name,from:c.pointsToConnect[0],to:c.pointsToConnect[1]})})
const coupling=pairCouplingReports(input,traces).map(p=>({matched:p.matched,uncoupled:p.conductors.map(c=>c.uncoupledLengthMm)}))
return {clockLengths:lengths,clockSkew:Math.abs(lengths[0]-lengths[1]),coupling}
}
