from pathlib import Path

p = Path('../bus/lib/coupled-pair-routing.ts')
s = p.read_text()
for expression, stage in [('centerSearch.step()', 'corridor'), ('search.step()', 'package'), ('check.step()', 'reachability')]:
    assert s.count(expression) == 1
    s = s.replace(expression, expression + f'''
                    if ({'centerSearch' if stage == 'corridor' else 'search' if stage == 'package' else 'check'}.expanded % 20000 === 0) console.log("PAIR_SEARCH:" + JSON.stringify({{stage: "{stage}", pair: pair.connectionNames, layer, expanded: {'centerSearch' if stage == 'corridor' else 'search' if stage == 'package' else 'check'}.expanded, approachStep, shift, centerAlternative}}))''')
p.write_text(s)
p = Path('../bus/lib/negotiate-lanes.ts')
s = p.read_text()
old = '        const generator = routeCoupledPair(input, unit.pair, fixedCopper, {'
assert s.count(old) == 1
s = s.replace(old, '''        console.log("PAIR_START:" + JSON.stringify({pair: unit.pair.connectionNames, visit, layer, available, routed: routed.size}))
''' + old)
old = '        if (!step.value) {\n          if (previous.length'
assert s.count(old) == 1
s = s.replace(old, '''        console.log("PAIR_END:" + JSON.stringify({pair: unit.pair.connectionNames, accepted: Boolean(step.value), routed: routed.size}))
        if (!step.value) {
          if (previous.length''')
p.write_text(s)
