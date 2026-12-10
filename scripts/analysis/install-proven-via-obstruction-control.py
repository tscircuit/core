from pathlib import Path
p=Path("autorouter/lib/autorouter-pipelines/AutoroutingPipeline9_PreloadedTraceGraph/splitNodesWithoutThroughViaSite.ts")
s=p.read_text()
a="""    // Pads and immutable copper together leave no legal via centre.
    // setRegionViaAreaFractions sets the fraction on these same node objects
    // while building the pathing graph, before this refinement runs.
    if (node.viaAreaFraction === 0) return true

"""
assert s.count(a)==1
s=s.replace(a,"")
a='return nearby.some(({ route, start, end, radius, kind }): boolean => {'
assert s.count(a)==1
s=s.replace(a,'return nearby.some(({ route, start, end, radius }): boolean => {')
a='        kind !== "wire" ||\n'
assert s.count(a)==1
p.write_text(s.replace(a,''))
