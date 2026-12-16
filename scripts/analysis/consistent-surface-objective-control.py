from pathlib import Path
import sys
root=Path(sys.argv[1]);mode=sys.argv[2]
p=root/'lib/route-surface-bridge.ts';s=p.read_text()
assert s.count('  escapes: Trace[]\n}')==1
s=s.replace('  escapes: Trace[]\n}', '  escapes: Trace[]\n  searchCost?: number\n}')
assert s.count('          completed = result')==1
s=s.replace('          completed = result', '          completed = { ...result, searchCost: cost }')
p.write_text(s)
p=root/'lib/route-surface-bridge-on-carriers.ts';s=p.read_text()
s=s.replace('  let bestConflicts = Infinity\n  let bestLength = Infinity','  let bestSearchCost = Infinity')
old="""    const routeLength = length(joined.route)
    if (
      count < bestConflicts ||
      (count === bestConflicts && routeLength < bestLength)
    ) {
      best = candidate
      bestConflicts = count
      bestLength = routeLength
    }"""
assert s.count(old)==1
s=s.replace(old,"""    const searchCost = candidate.searchCost ?? length(joined.route)
    if (searchCost < bestSearchCost) {
      best = candidate
      bestSearchCost = searchCost
    }""")
p.write_text(s)
if mode=='consistent_20':
    p=root/'lib/negotiate-surface-routes.ts';s=p.read_text()
    assert s.count('softPenalty: 2,')==1
    assert s.count('softPenalty: Math.min(300, 5 + round * 2),')==1
    s=s.replace('softPenalty: 2,','softPenalty: 20,').replace('softPenalty: Math.min(300, 5 + round * 2),','softPenalty: Math.min(300, 20 + round * 2),')
    p.write_text(s)
print('CONSISTENT_SURFACE_OBJECTIVE_MODE',mode)
