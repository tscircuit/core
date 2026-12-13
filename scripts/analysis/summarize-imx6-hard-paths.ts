import { TinyHyperGraphSolver } from "../../../autorouter/node_modules/tiny-hypergraph/lib/index.ts"

function hasFinitePath(solver: any, routeId: number, reverse = false, straightCrossings = false): unknown {
  const { problem, topology, state } = solver
  const savedRoute = state.currentRouteId
  const savedNet = state.currentRouteNetId
  state.currentRouteId = routeId
  state.currentRouteNetId = problem.routeNet[routeId]
  const start = reverse ? problem.routeEndPort[routeId] : problem.routeStartPort[routeId]
  const goal = reverse ? problem.routeStartPort[routeId] : problem.routeEndPort[routeId]
  const first = solver.getStartingNextRegionId(routeId, start)
  const queue = first === undefined ? [] : [[start, first]]
  const seen = new Set(queue.map(([port, region]) => port * topology.regionCount + region))
  let blockedPorts = 0
  let blockedCrossings = 0
  let angularFalsePositives = 0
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
        const ax = topology.portX[from], ay = topology.portY[from]
        const bx = topology.portX[port], by = topology.portY[port]
        const orient = (cx, cy, dx, dy, ex, ey) => (dx-cx)*(ey-cy)-(dy-cy)*(ex-cx)
        const realCrossing = state.regionSegments[region].some(([owner, c, d]) => {
          if (problem.routeNet[owner] === state.currentRouteNetId) return false
          const cx=topology.portX[c], cy=topology.portY[c], dx=topology.portX[d], dy=topology.portY[d]
          return orient(ax,ay,bx,by,cx,cy)*orient(ax,ay,bx,by,dx,dy)<-1e-16 && orient(cx,cy,dx,dy,ax,ay)*orient(cx,cy,dx,dy,bx,by)<-1e-16
        })
        if (!realCrossing) angularFalsePositives++
        if (!straightCrossings || realCrossing) {
          blockedCrossings++
          continue
        }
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
  return { reachable: reached, visited: seen.size, blockedPorts, blockedCrossings, angularFalsePositives }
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
    failedRoutes: routeIds.map(routeId => ({
      endpoints: (solver.problem.routeMetadata?.[routeId]?.simpleRouteConnection?.pointsToConnect ?? []).map(point => ({
        hasPcbPort: !!point.pcb_port_id,
        existingViaAttachment: point.pointId?.includes(':via:') ?? false,
        layerCount: point.layers?.length ?? 1,
      })),
      initial: hasFinitePath(fresh, routeId),
      reverse: hasFinitePath(fresh, routeId, true),
      straight: hasFinitePath(fresh, routeId, false, true),
      reverseStraight: hasFinitePath(fresh, routeId, true, true),
    })),
  }
}
