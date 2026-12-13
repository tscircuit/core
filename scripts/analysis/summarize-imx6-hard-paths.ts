import { TinyHyperGraphSolver } from "../../../autorouter/node_modules/tiny-hypergraph/lib/index.ts"

function hasFinitePath(solver: any, routeId: number): unknown {
  const { problem, topology, state } = solver
  const savedRoute = state.currentRouteId
  const savedNet = state.currentRouteNetId
  state.currentRouteId = routeId
  state.currentRouteNetId = problem.routeNet[routeId]
  const start = problem.routeStartPort[routeId]
  const goal = problem.routeEndPort[routeId]
  const first = solver.getStartingNextRegionId(routeId, start)
  const queue = first === undefined ? [] : [[start, first]]
  const seen = new Set(queue.map(([port, region]) => port * topology.regionCount + region))
  let blockedPorts = 0
  let blockedCrossings = 0
  let reached = false
  for (let i = 0; i < queue.length && !reached; i++) {
    const [from, region] = queue[i]
    const owner = problem.regionNetId[region]
    if (owner !== -1 && owner !== state.currentRouteNetId) continue
    for (const port of topology.regionIncidentPorts[region]) {
      const assigned = state.portAssignment[port]
      if (solver.isPortReservedForDifferentNet(port) || (assigned !== -1 && assigned !== state.currentRouteNetId)) {
        blockedPorts++
        continue
      }
      if (!Number.isFinite(solver.computeG({ portId: from, nextRegionId: region, g: 0 }, port))) {
        blockedCrossings++
        continue
      }
      if (port === goal) {
        reached = true
        break
      }
      if (port === from || problem.portSectionMask[port] === 0) continue
      const incident = topology.incidentPortRegion[port]
      const next = incident[0] === region ? incident[1] : incident[0]
      if (next === undefined) continue
      const key = port * topology.regionCount + next
      if (seen.has(key)) continue
      seen.add(key)
      queue.push([port, next])
    }
  }
  state.currentRouteId = savedRoute
  state.currentRouteNetId = savedNet
  return { reachable: reached, visited: seen.size, blockedPorts, blockedCrossings }
}

export function summarizeHardPaths(solver: any): unknown {
  if (!solver?.topology || !solver?.problem) return null
  const fresh = new TinyHyperGraphSolver(solver.topology, solver.problem, {
    minViaPadDiameter: solver.minViaPadDiameter,
    TRACE_DENSITY_COST_FACTOR: solver.TRACE_DENSITY_COST_FACTOR,
  })
  const caches = fresh.state.regionIntersectionCaches
  const routeIds = [...new Set([
    ...(solver.staticallyUnroutableRoutes ?? []).map(r => r.routeId),
    ...(solver.getNeverSuccessfullyRoutedRoutes?.() ?? []).map(r => r.routeId),
  ])]
  return {
    initialFixedCostMax: Math.max(...caches.map(c => c.existingRegionCost)),
    initialFixedCrossingRegions: caches.filter(c => c.existingSameLayerIntersections > 0).length,
    initialFixedLayerChanges: caches.reduce((sum, c) => sum + c.existingEntryExitLayerChanges, 0),
    failedRoutes: routeIds.map(routeId => ({ initial: hasFinitePath(fresh, routeId), current: hasFinitePath(solver, routeId) })),
  }
}
