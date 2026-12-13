import { getPipeline9PadClearanceDeficit } from "../../../autorouter/lib/autorouter-pipelines/AutoroutingPipeline9_PreloadedTraceGraph/getPipeline9PadClearanceDeficit.ts"
import { createViaSiteSampler } from "../../../autorouter/lib/autorouter-pipelines/AutoroutingPipeline9_PreloadedTraceGraph/createViaSiteSampler.ts"

export function summarizeDetailedFailure(pipeline: any): unknown {
  const solver = pipeline.highDensityRouteSolver
  const node = solver?.failedNode ?? solver?.activeNode
  if (!node) return null
  const capacityNode = pipeline.capacityNodes.find(candidate => candidate.capacityMeshNodeId === node.capacityMeshNodeId)
  const deficits = node.portPoints.map(point => getPipeline9PadClearanceDeficit({
    route: { connectionName: point.connectionName, rootConnectionName: point.rootConnectionName, traceThickness: pipeline.minTraceWidth, viaDiameter: pipeline.viaDiameter, route: [point, point], vias: [] },
    obstacles: pipeline.srj.obstacles,
    connMap: pipeline.connMap,
    traceClearance: pipeline.srj.minTraceToPadEdgeClearance ?? pipeline.srj.defaultObstacleMargin ?? 0.1,
    viaToPadClearance: pipeline.srj.minViaEdgeToPadEdgeClearance ?? 0.1,
    layerCount: pipeline.srj.layerCount,
    allowBlindAndBuriedVias: pipeline.srj.allowBlindAndBuriedVias === true,
  }))
  const viaSamples = capacityNode && createViaSiteSampler({srj: pipeline.srj, connMap: pipeline.connMap, viaDiameter: pipeline.viaDiameter})(capacityNode)
  const scalars = object => Object.fromEntries(Object.entries(object ?? {}).filter(([, item]) => typeof item === 'number' || typeof item === 'boolean'))
  return {
    replanCount: pipeline.failedNodeReplans.length,
    nodeLayerCount: node.availableZ?.length,
    minDimensionToTraceWidth: Math.min(node.width, node.height) / pipeline.minTraceWidth,
    portCount: node.portPoints.length,
    pairCount: node.portPointsInPairs?.length,
    layerChanges: node.portPointsInPairs?.filter(([a,b])=>a.z!==b.z).length,
    portsInsideForeignPadClearance: deficits.filter(deficit=>deficit>1e-9).length,
    maximumPortPadDeficitMm: Math.max(0,...deficits),
    sampledViaSiteAvailable: viaSamples?.hasViaSite ?? null,
    stats: scalars(solver.stats),
    failedSolvers: solver.failedSolvers.map(child=>({ iterations: child.iterations, stats: scalars(child.stats), errorKinds: ['port','pad','via','fixed','route','candidate','iteration','clearance','layer','search','limit','failed','path','impossible','outside','bounds'].filter(word=>String(child.error).toLowerCase().includes(word)) })),
  }
}
