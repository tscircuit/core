import{readFileSync}from"node:fs"
import{measureSignalPath as centerline}from"../../../measurement/lib/measure-signal-path.ts"
import{measureSignalPath as contacted,contactCounts}from"../../../measurement/lib/measure-signal-path-contact-audit.ts"
for(const root of["baseline","captured"]){
 const c=JSON.parse(readFileSync(`../${root}/results/head/h616/circuit.json`,"utf8"))
 const input=JSON.parse(readFileSync(`../${root}/results/head/h616/phase-1-start.srj.json`,"utf8"))
 const parent=new Map<string,string>()
 function find(id:string):string{const p=parent.get(id);if(!p){parent.set(id,id);return id}if(p===id)return id;const r=find(p);parent.set(id,r);return r}
 for(const source of c.filter(e=>e.type==="source_trace"))for(const id of[...source.connected_source_port_ids??[],...source.connected_source_net_ids??[]])parent.set(find(id),find(source.source_trace_id))
 const pair=input.differentialPairs.at(-1)
 const aliases=new Map(pair.connectionNames.map(name=>{const connection=input.connections.find(c=>c.name===name);return[find(connection.source_trace_id??name),name]}))
 const traces=c.filter(e=>e.type==="pcb_trace").map(t=>{const name=aliases.get(find(t.source_trace_id??t.connection_name??""));return name?{...t,source_trace_id:name,connection_name:name}:t})
 for(const scope of["completed_bus","final_board"]){
  const copper=scope==="completed_bus"?traces.filter(t=>t.pcb_trace_id.startsWith("bus_lane_")):traces
  const rows=pair.connectionNames.map(name=>{const connection=input.connections.find(c=>c.name===name);const params={input,traces:copper,connectionName:name,from:connection.pointsToConnect[0],to:connection.pointsToConnect[1]};const nominal=centerline(params);const actual=contacted(params);return{name,nominal,contacted:actual,contacts:{...contactCounts}}})
  console.log("H616_FINITE_COPPER_CONTACT_AUDIT:"+JSON.stringify({root,scope,rows,nominalSkew:Math.abs(rows[0].nominal-rows[1].nominal),contactedSkew:Math.abs(rows[0].contacted-rows[1].contacted)}))
 }
}
