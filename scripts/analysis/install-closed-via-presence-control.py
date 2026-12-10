from pathlib import Path
p=Path("autorouter/lib/autorouter-pipelines/AutoroutingPipeline9_PreloadedTraceGraph/createViaSiteSampler.ts")
s=p.read_text()
a="    return { columns, rows, isClearOfCopper, hasViaSite }"
b="""    // Presence includes the closed cell boundary; the uniform cell-centre
    // bitmap still describes area and remains aligned with copper mesh cuts.
    if (!hasViaSite) {
      const isLegal = (point: Point): boolean =>
        isViaClearOfCopper({ point, fixedCopper, copperReach }) &&
        isViaClearOfPads({ point, nearbyObstacles, padReach })
      for (let column = 0; column < columns && !hasViaSite; column++) {
        const x = minX + (columns === 1 ? 0.5 : column / (columns - 1)) * node.width
        hasViaSite = isLegal({ x, y: minY }) || isLegal({ x, y: maxY })
      }
      for (let row = 0; row < rows && !hasViaSite; row++) {
        const y = minY + (rows === 1 ? 0.5 : row / (rows - 1)) * node.height
        hasViaSite = isLegal({ x: minX, y }) || isLegal({ x: maxX, y })
      }
    }
"""+a
assert s.count(a)==1
p.write_text(s.replace(a,b))
p=Path("autorouter/lib/autorouter-pipelines/AutoroutingPipeline9_PreloadedTraceGraph/setRegionViaAreaFractions.ts")
s=p.read_text()
a="      ? clearSampleCount / sampleCount"
b="      ? Math.max(1, clearSampleCount) / sampleCount"
assert s.count(a)==1
p.write_text(s.replace(a,b))
