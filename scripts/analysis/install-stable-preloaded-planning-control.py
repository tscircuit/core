from pathlib import Path
p=Path("autorouter/lib/autorouter-pipelines/AutoroutingPipeline9_PreloadedTraceGraph/PreprocessSimpleRouteJsonWithoutTraceObstaclesSolver.ts")
s=p.read_text()
a="    this.outputSrj = traces === undefined ? outputSrj : { ...outputSrj, traces }"
b="""    this.outputSrj = traces === undefined ? outputSrj : {
      ...outputSrj,
      traces: traces.map(trace => ({...trace,isFixed:true})),
    }"""
assert s.count(a)==1
p.write_text(s.replace(a,b))
