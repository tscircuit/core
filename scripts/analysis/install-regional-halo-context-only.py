from pathlib import Path
p=Path("autorouter/lib/autorouter-pipelines/AutoroutingPipeline9_PreloadedTraceGraph/Pipeline9HighDensitySolver.ts")
s=p.read_text()
a="""    this.activeFallbackFixedObstacleRoutes = fallbackProblem.fixedObstacleRoutes"""
b="""    const fixedCopperBounds = getNodeBounds(regionalNode, this.obstacleMargin)
    this.activeFallbackFixedObstacleRoutes = fixedHdRoutes.filter(route =>
      !movableFixedRouteConnectionNames.has(route.connectionName) &&
      routeOverlapsNode(route, regionalNode, fixedCopperBounds,
        Math.max(this.traceWidth, this.viaDiameter) / 2, this),
    )"""
assert s.count(a)==1;s=s.replace(a,b)
p.write_text(s)
