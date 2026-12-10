from pathlib import Path
p=Path("bus/lib/prepare-multi-terminal-fanouts.ts")
s=p.read_text()
s='import {prepareMultiTerminalFanoutsTogether} from "./prepare-multi-terminal-fanouts-together"\n'+s
marker="  const branched = connections.filter("
assert s.count(marker)==1
extra="""  if (!input.traces?.length) {
    const protectedTerminals = new Map()
    for (const connection of connections) {
      const nativeLayers = new Set(connection.pointsToConnect.map(point => point.layer))
      if (nativeLayers.size !== 1 || !connection.pointsToConnect.every(point => isUnroutedComponentPad(input,connection,point))) continue
      const owners = new Set([connection.name,connection.source_trace_id,...connection.pointsToConnect.flatMap(point => [point.pointId,point.pcb_port_id])])
      const pendingPads = input.obstacles.filter(pad => pad.componentId && pad.connectedTo.some(id => owners.has(id)) && !pad.layers.some(layer => nativeLayers.has(layer)))
      if (!pendingPads.length) continue
      let nearestIndex = 0
      let nearestDistance = Infinity
      for (const [index,point] of connection.pointsToConnect.entries()) {
        const distance = Math.min(...pendingPads.map(pad => Math.hypot(point.x-pad.center.x,point.y-pad.center.y)))
        if (distance < nearestDistance) { nearestIndex=index; nearestDistance=distance }
      }
      protectedTerminals.set(connection.name,nearestIndex)
    }
    if (protectedTerminals.size) {
      const prepared = yield* prepareMultiTerminalFanoutsTogether({input,connections})
      const originalByName = new Map(connections.map(connection => [connection.name,connection]))
      const exitsByName = new Map(prepared.connections.map(connection => [connection.name,connection]))
      const traces = prepared.traces.filter(trace => {
        const index = protectedTerminals.get(trace.connection_name)
        if (index === undefined) return false
        const pad = originalByName.get(trace.connection_name)!.pointsToConnect[index]
        return Math.hypot(trace.route[0].x-pad.x,trace.route[0].y-pad.y)<1e-8
      })
      if (traces.length) {
        console.log('TAP_FANOUT_PREPARATION:'+JSON.stringify({nets:protectedTerminals.size,escapes:traces.length,vias:traces.reduce((count,trace)=>count+trace.route.filter(point=>point.route_type==='via').length,0)}))
        return {
          connections,
          traces,
          escapes:[],
        }
      }
    }
  }
"""
p.write_text(s.replace(marker,extra+marker))

p=Path("bus/lib/bus-lanes-pipeline-solver.ts")
s=p.read_text()
a="""        connection.pointsToConnect.every((point) =>
          isUnroutedComponentPad(input, connection, point),
        ),"""
b="""        connection.pointsToConnect.every((point) =>
          getComponentPad({ input, connection, point }) !== undefined,
        ),"""
assert s.count(a)==1
p.write_text(s.replace(a,b))
