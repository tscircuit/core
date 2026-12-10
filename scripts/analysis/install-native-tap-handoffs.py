from pathlib import Path

path = Path("bus/lib/prepare-multi-terminal-fanouts.ts")
source = path.read_text()
source = 'import {prepareMultiTerminalFanoutsTogether} from "./prepare-multi-terminal-fanouts-together"\n' + source
marker = "  const branched = connections.filter("
assert source.count(marker) == 1
control = """  if (!input.traces?.length) {
    const taps = new Set(connections.filter(connection => {
      const layers = new Set(connection.pointsToConnect.map(point => point.layer))
      if (layers.size !== 1) return false
      if (!connection.pointsToConnect.every(point => isUnroutedComponentPad(input,connection,point))) return false
      const owners = new Set([connection.name, connection.source_trace_id, ...connection.pointsToConnect.flatMap(point => [point.pointId,point.pcb_port_id])])
      return input.obstacles.some(pad => pad.componentId && pad.connectedTo.some(id => owners.has(id)) && !pad.layers.some(layer => layers.has(layer)))
    }).map(connection => connection.name))
    if (taps.size) {
      const prepared = yield* prepareMultiTerminalFanoutsTogether({input,connections})
      const tapEscapes = prepared.traces.filter(trace => taps.has(trace.connection_name!))
      if (tapEscapes.length) {
        console.log('TAP_FANOUT_PREPARATION:'+JSON.stringify({nets:taps.size,escapes:tapEscapes.length,vias:tapEscapes.reduce((count,trace)=>count+trace.route.filter(point=>point.route_type==='via').length,0)}))
        const handoffs=new Map(prepared.connections.filter(connection=>taps.has(connection.name)).map(connection=>[connection.name,connection]))
        return {connections:connections.map(connection=>handoffs.get(connection.name)??connection),traces:tapEscapes,escapes:[]}
      }
    }
  }
"""
path.write_text(source.replace(marker, control + marker))
