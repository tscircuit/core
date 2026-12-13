export function summarizeStaticCut(solver: any): unknown[] {
  if (!solver?.problem || !solver?.topology) return []
  const { problem, topology } = solver
  const assignments = new Int32Array(solver.state.portAssignment)
  for (const row of problem.initialAssignments ?? []) {
    if (problem.routeIsFixed?.[row.routeId] === 1) continue
    assignments[row.fromPortId] = -1
    assignments[row.toPortId] = -1
  }
  for (const row of problem.initialAssignments ?? []) {
    if (problem.routeIsFixed?.[row.routeId] !== 1) continue
    assignments[row.fromPortId] = problem.routeNet[row.routeId]
    assignments[row.toPortId] = problem.routeNet[row.routeId]
  }
  return (solver.staticallyUnroutableRoutes ?? []).map(({ routeId }) => {
    const start = problem.routeStartPort[routeId]
    const goal = problem.routeEndPort[routeId]
    const net = problem.routeNet[routeId]
    const initial = solver.getStartingNextRegionId(routeId, start)
    const reach = (allStarts: boolean, ignorePorts: boolean, ignoreRegions: boolean) => {
      const starts = allStarts ? topology.incidentPortRegion[start] : [initial]
      const queue = starts.filter(r => r !== undefined).map(region => [start, region])
      const seen = new Set(queue.map(([port, region]) => port * topology.regionCount + region))
      let blockedPorts = 0
      let blockedRegions = 0
      for (let i = 0; i < queue.length; i++) {
        const [current, region] = queue[i]
        if (!ignoreRegions && problem.regionNetId[region] !== -1 && problem.regionNetId[region] !== net) {
          blockedRegions++
          continue
        }
        for (const port of topology.regionIncidentPorts[region]) {
          const reserved = problem.portReservationNetId?.[port] ?? -1
          const endpoints = solver.problemSetup.portEndpointNetIds[port]
          const endpointConflict = endpoints && [...endpoints].some(owner => owner !== net)
          if (!ignorePorts && (reserved === -2 || (reserved !== -1 && reserved !== net) || endpointConflict || (assignments[port] !== -1 && assignments[port] !== net))) {
            blockedPorts++
            continue
          }
          if (port === goal) return { reachable: true, visited: seen.size, blockedPorts, blockedRegions }
          if (port === current || problem.portSectionMask[port] === 0) continue
          const neighbors = topology.incidentPortRegion[port]
          const next = neighbors[0] === region ? neighbors[1] : neighbors[0]
          if (next === undefined) continue
          const key = port * topology.regionCount + next
          if (seen.has(key)) continue
          seen.add(key)
          queue.push([port, next])
        }
      }
      return { reachable: false, visited: seen.size, blockedPorts, blockedRegions }
    }
    return {
      startIncidentRegions: topology.incidentPortRegion[start].length,
      goalIncidentRegions: topology.incidentPortRegion[goal].length,
      startRegionPortCount: topology.regionIncidentPorts[initial]?.length,
      startRegionReservedForOwnNet: problem.regionNetId[initial] === net,
      original: reach(false, false, false),
      allStarts: reach(true, false, false),
      ignorePortReservations: reach(true, true, false),
      ignoreRegionReservations: reach(true, false, true),
      ignoreAllReservations: reach(true, true, true),
    }
  })
}
