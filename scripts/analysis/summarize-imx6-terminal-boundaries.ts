import { createPreloadedCopperLookup } from "../../../autorouter/lib/autorouter-pipelines/AutoroutingPipeline9_PreloadedTraceGraph/createPreloadedCopperLookup.ts"

export function summarizeTerminalBoundaries(pipeline: any, solver: any): unknown {
  if (!solver?.topology) return null
  const { topology, problem } = solver
  const lookup = createPreloadedCopperLookup({ srj: pipeline.srj, connMap: pipeline.connMap, traceWidth: pipeline.minTraceWidth, viaDiameter: pipeline.viaDiameter })
  const failures = [
    ...(solver.staticallyUnroutableRoutes ?? []),
    ...(solver.getNeverSuccessfullyRoutedRoutes?.() ?? []),
  ]
  return failures.map(({ routeId }) => {
    const connection = problem.routeMetadata[routeId].simpleRouteConnection
    const root = connection.__rootConnectionNames?.[0] ?? connection.name
    const goal = problem.routeEndPort[routeId]
    const point = connection.pointsToConnect[1]
    const pad = pipeline.srj.obstacles.find(obstacle => obstacle.connectedTo.includes(point.pcb_port_id))
    const z = topology.portZ[goal]
    const reached = new Set<number>(topology.incidentPortRegion[goal])
    const queue = [...reached]
    for (let index=0; index<queue.length && queue.length<100; index++) {
      const region=queue[index]
      if (problem.regionNetId[region] !== -1 && problem.regionNetId[region] !== problem.routeNet[routeId]) continue
      for (const port of topology.regionIncidentPorts[region]) {
        const reserved=problem.portReservationNetId?.[port] ?? -1
        if (reserved !== -1 && reserved !== problem.routeNet[routeId]) continue
        if ([...(solver.problemSetup.portEndpointNetIds[port] ?? [])].some(net => net !== problem.routeNet[routeId])) continue
        if ((problem.initialAssignments ?? []).some(a => (a.fromPortId===port || a.toPortId===port) && problem.routeNet[a.routeId] !== problem.routeNet[routeId])) continue
        for (const next of topology.incidentPortRegion[port]) {
          if (reached.has(next)) continue
          reached.add(next)
          queue.push(next)
        }
      }
    }
    return {
      endpointComponentPadCount: pad && pipeline.srj.obstacles.filter(other => other.componentId === pad.componentId).length,
      endpointCopperBlockerCount: lookup.getBlockers({ ...point, z }).filter(route => !pipeline.connMap.areIdsConnected(route.rootConnectionName ?? route.connectionName, root)).length,
      reachableRegionCount: reached.size,
      regions: [...reached].slice(0,12).map(regionId => {
        const nodeId = topology.regionMetadata[regionId].capacityMeshNodeId
        const node = pipeline.capacityNodes.find(node => node.capacityMeshNodeId === nodeId)
        const boundaries = pipeline.preloadedTraceGraphSolver.getOutput().filter(segment => segment.nodeIds.includes(nodeId) && segment.availableZ.includes(z))
        return {
          isTarget: !!node?._containsTarget,
          nodeLayerCount: node?.availableZ.length,
          neighboringRegions: topology.regionIncidentPorts[regionId].flatMap(port => topology.incidentPortRegion[port].filter(other => other !== regionId)).map(other => {
            const metadata = topology.regionMetadata[other]
            const adjacent = pipeline.capacityNodes.find(node => node.capacityMeshNodeId === metadata.capacityMeshNodeId)
            return {
              reservedForeign: problem.regionNetId[other] !== -1 && problem.regionNetId[other] !== problem.routeNet[routeId],
              isTarget: !!adjacent?._containsTarget,
              isObstacle: !!adjacent?._containsObstacle,
              layers: adjacent?.availableZ.length,
              fixedCopperClosed: pipeline.nodeIdsBlockedByFixedCopper.has(metadata.capacityMeshNodeId),
              ports: topology.regionIncidentPorts[other].map(p => ({
                sectionDisabled: problem.portSectionMask[p] === 0,
                endpointForeign: [...(solver.problemSetup.portEndpointNetIds[p] ?? [])].some(net => net !== problem.routeNet[routeId]),
                copperReservationForeign: (problem.portReservationNetId?.[p] ?? -1) !== -1 && problem.portReservationNetId[p] !== problem.routeNet[routeId],
                initialOwners: (problem.initialAssignments ?? []).filter(a => a.fromPortId === p || a.toPortId === p).map(a => ({
                  fixed: problem.routeIsFixed[a.routeId] === 1,
                  ownNet: problem.routeNet[a.routeId] === problem.routeNet[routeId],
                })),
              })),
            }
          }),
          regionPortCount: topology.regionIncidentPorts[regionId].length,
          boundaries: boundaries.map(segment => {
            const spans = lookup.getClearSpans({ ...segment, z })
            const dx=segment.end.x-segment.start.x, dy=segment.end.y-segment.start.y
            const lengthSquared=dx*dx+dy*dy
            const fractions=segment.portPoints.filter(port => port.availableZ.includes(z)).map(port => ((port.x-segment.start.x)*dx+(port.y-segment.start.y)*dy)/lengthSquared)
            return {
              portCount: fractions.length,
              clearSpanCount: spans.length,
              clearSpanWithoutPort: spans.filter(([a,b]) => !fractions.some(f => f>a+1e-9 && f<b-1e-9)).length,
              clearSpanLength: spans.reduce((sum,[a,b]) => sum+(b-a)*Math.sqrt(lengthSquared),0),
              excludedGapCount: [...pipeline.preloadedTraceGraphSolver.clearanceGapsByPortId.values()].filter(gap => gap.port.nodeIds.includes(nodeId) && pipeline.excludedGaps.has(gap)).length,
            }
          }),
          reservedPorts: topology.regionIncidentPorts[regionId].map(portId => {
            const metadata = topology.portMetadata[portId]
            const nets = metadata?._preloadedCopperNetIds ?? []
            return {
              isGoal: portId === goal,
              copperNetCount: nets.length,
              logicalOwnNetCount: nets.filter(net => pipeline.connMap.areIdsConnected(net, root)).length,
              reservedForeign: (problem.portReservationNetId?.[portId] ?? -1) !== -1 && problem.portReservationNetId[portId] !== problem.routeNet[routeId],
            }
          }),
        }
      }),
    }
  })
}
