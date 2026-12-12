import os
from pathlib import Path

p = Path('../bus/lib/route-surface-ordinary-signals.ts')
s = p.read_text()
if os.environ['SOURCE_MODE'] == 'native_expand_domains':
    assert s.count('expandEmptyDomainsOnly: true') == 1
    s = s.replace('expandEmptyDomainsOnly: true', 'expandEmptyDomainsOnly: false')
p.write_text(s)
p = Path('../bus/lib/route-fresh-surface-buses.ts')
s = p.read_text()
old = '      const paired: Trace[] = plan.value.traces'
assert s.count(old) == 1
s = s.replace(old, '      console.log("SURFACE_PAIR_PLAN:" + JSON.stringify({paired: plan.value.traces.length, escapes: plan.value.escapes.length, native: plan.value.nativeSeed}))\n' + old)
old = '''      if (ordinaryNames.size)
        state = yield* routeSurfaceOrdinarySignals(state, ordinaryNames, {'''
assert s.count(old) == 1
s = s.replace(old, '''      if (ordinaryNames.size) {
        console.log("SURFACE_ORDINARY_START:" + JSON.stringify({count: ordinaryNames.size}))
        state = yield* routeSurfaceOrdinarySignals(state, ordinaryNames, {''')
old = '''        })
      if (!state) {
        plan = plans.next()'''
assert s.count(old) == 1
s = s.replace(old, '''        })
        console.log("SURFACE_ORDINARY_END:" + JSON.stringify({accepted: Boolean(state), traces: state?.traces.length}))
      }
      if (!state) {
        plan = plans.next()''')
p.write_text(s)
p = Path('../bus/lib/negotiate-signal-sites.ts')
s = p.read_text()
old = '    variants.set(connection.name, choices)'
assert s.count(old) == 1
s = s.replace(old, '    console.log("SITE_DOMAIN:" + JSON.stringify({name: connection.name, choices: choices.length}))\n' + old)
p.write_text(s)
