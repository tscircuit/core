import { readFileSync } from "node:fs"
import { pairCouplingReports } from "../../../measurement/lib/pair-coupling.ts"
for(const side of ["base","head"]) {
  const input = JSON.parse(readFileSync(`../results/${side}/imx6/phase-1-start.srj.json`,"utf8"))
  const circuit = JSON.parse(readFileSync(`../results/${side}/imx6/circuit.json`,"utf8"))
  const traces = circuit.filter(t=>t.type==="pcb_trace")
  const parent = new Map<string,string>()
  function find(id: string): string {
    const root=parent.get(id)
    if(!root){parent.set(id,id);return id}
    if(root===id)return id
    const canonical=find(root);parent.set(id,canonical);return canonical
  }
  for(const source of circuit.filter(t=>t.type==="source_trace"))
    for(const id of [...source.connected_source_port_ids??[],...source.connected_source_net_ids??[]])
      parent.set(find(id),find(source.source_trace_id))
  const pairNames=new Map<string,string>()
  for(const pair of input.differentialPairs??[])for(const name of pair.connectionNames){
    const connection=input.connections.find(c=>c.name===name)
    pairNames.set(find(connection.source_trace_id??name),name)
  }
  const aliases=traces.map(t=>{
    const name=pairNames.get(find(t.source_trace_id??t.connection_name??""))
    return name?{...t,source_trace_id:name,connection_name:name}:t
  })
  const engineeringInput={...input,differentialPairs:input.differentialPairs.map(pair=>({...pair,traceGap:pair.traceGap??input.minTraceToPadEdgeClearance,maxUncoupledLength:7.5}))}
  const summarize = (request,copper) => pairCouplingReports(request,copper).map(p=>({matched:p.matched,uncoupledMm:p.conductors.map(c=>c.uncoupledLengthMm),coupledFraction:p.conductors.map(c=>c.coupledFraction)}))
  console.log("NATIVE_BGA_SAFE_COUPLING:"+JSON.stringify({side,declaredPaths:summarize(input,traces),engineeringTarget:{maxUncoupledMm:7.5,gapMm:input.minTraceToPadEdgeClearance},engineeringPaths:summarize(engineeringInput,traces),engineeringWholeNets:summarize(engineeringInput,aliases)}))
}
