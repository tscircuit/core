from pathlib import Path
p=Path("autorouter/lib/autorouter-pipelines/AutoroutingPipeline9_PreloadedTraceGraph/pipeline9PreloadedTraceUpdates.ts")
s=p.read_text()
a="""    convertPreloadedTraceToHdRoutes(
      trace,
      traceIndex,
      pipeline.originalSrj.layerCount,
      pipeline.viaDiameter,
      pipeline.connMap,
    ),"""
assert s.count(a)==1
p.write_text(s.replace(a,a[:-1]+".map(route => ({...route,isFixed:true})),",1))
