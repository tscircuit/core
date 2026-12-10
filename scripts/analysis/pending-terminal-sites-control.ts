function getUnrequestedTerminalReservations(input: SimpleRouteJson): Obstacle[] {
  const ports = new Set(input.connections.flatMap(connection => connection.pointsToConnect.map(point => point.pcb_port_id)))
  const layers = getCopperLayerNames(input.layerCount)
  const pending = input.obstacles.filter(pad => pad.componentId && pad.layers.length === 1 && pad.circuitJsonMetadata?.pcb_port_id && !ports.has(pad.circuitJsonMetadata.pcb_port_id) && pad.connectedTo.some(id => ports.has(id)))
  const reservations: Obstacle[] = []
  const traces: import('./types').Trace[] = []
  function visit(index: number): boolean {
    if(index === pending.length) return true
    const pad = pending[index]
    const port = pad.circuitJsonMetadata!.pcb_port_id!
    const point = {...pad.center,layer:pad.layers[0],pcb_port_id:port}
    const connection = {name:port,pointsToConnect:[point,point]}
    const search = expandedSignalSites({input:{...input,obstacles:[...input.obstacles,...reservations],connections:[connection],traces:[...(input.traces ?? []),...traces]},connection,targetLayer:layers.find(layer => !pad.layers.includes(layer))!})
    let step = search.next()
    while(!step.done) step = search.next()
    for(const site of step.value[0]) {
      const via = site.escape.route.find(point => point.route_type === 'via')!
      reservations.push({type:'rect',shape:'circle',center:{x:via.x,y:via.y},width:input.minViaPadDiameter ?? .3,height:input.minViaPadDiameter ?? .3,layers,connectedTo:pad.connectedTo.filter(id => !ports.has(id))})
      traces.push(site.escape)
      if(visit(index+1)) return true
      reservations.pop()
      traces.pop()
    }
    return false
  }
  const solved = visit(0)
  console.log('PRIVATE_BRANCH_SITE_RESERVATIONS:'+JSON.stringify({pending:pending.length,matched:solved?reservations.length:0}))
  return solved ? reservations : []
}
export function getEscapeSiteReservations(input: SimpleRouteJson): Obstacle[] {
  const existing = getPrimaryEscapeSiteReservations(input)
  return [...existing,...getUnrequestedTerminalReservations({...input,obstacles:[...input.obstacles,...existing]})]
}
