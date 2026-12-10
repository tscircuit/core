"""Isolate competing production hypotheses. Not a proposed source change."""
from pathlib import Path
import os,re
candidate=os.environ['CANDIDATE']
if candidate=='native-pair-policy':
    p=Path('head-bus/lib/coupled-pair-routing.ts')
    s=p.read_text();begin=s.index('  const requirePackageCoupling =');end=s.index('  const widths =',begin)
    p.write_text(s[:begin]+'  const requirePackageCoupling = nativePairPads && !negotiation?.allowProvisionalPairTuning\n'+s[end:])
elif candidate=='cleanup-policy':
    p=Path('head-bus/lib/finish-surface-timing.ts');s=p.read_text()
    old='(policy.preserveTiming || coupled.has(trace.connection_name!))'
    assert s.count(old)==1;p.write_text(s.replace(old,'policy.preserveTiming'))
elif candidate=='fanout-sites':
    for root in ['head-bus','head-core']:
        p=Path(root+'/node_modules/@tscircuit/fanout-solver/lib/route-local-signal-dogbones.ts')
        s=p.read_text()
        s,count=re.subn(r'allowNonAdjacentBoundarySites:\s*!input\.outline\?\.length,','allowNonAdjacentBoundarySites: !input.outline?.length && input.connections.some(connection => connection.pointsToConnect.length > 2),',s)
        assert count==1;p.write_text(s)
elif candidate=='reserved-vias':
    p=Path('head-bus/lib/negotiate-surface-routes.ts');s=p.read_text()
    old='!timed.has(targets[index].name) && (options.maxUntimedVias ?? 4) >= 4'
    assert s.count(old)==1
    p.write_text(s.replace(old,'frozen.size > 0 && '+old))
elif candidate=='grouped-carriers':
    p=Path('head-bus/lib/negotiate-surface-routes.ts');s=p.read_text()
    begin=s.index('    timed = new Set(');end=s.index('    frozen = new Set(',begin)
    s=s[:begin]+"    timed = new Set(native.buses?.filter(bus => !paired.size || bus.minLength !== undefined || bus.maxLength !== undefined || bus.maxLengthSkew !== undefined).flatMap(bus => bus.connectionNames) ?? []),\n"+s[end:]
    p.write_text(s)
elif candidate=='coupled-checkpoints':
    p=Path('head-bus/lib/negotiate-surface-routes.ts');s=p.read_text()
    begin=s.index('    timed = new Set(');end=s.index('    frozen = new Set(',begin)
    s=s[:begin]+"    timed = new Set(native.buses?.filter(bus => !paired.size || bus.minLength !== undefined || bus.maxLength !== undefined || bus.maxLengthSkew !== undefined).flatMap(bus => bus.connectionNames) ?? []),\n"+s[end:]
    old='!timed.has(targets[index].name) && (options.maxUntimedVias ?? 4) >= 4'
    assert s.count(old)==1
    s=s.replace(old,'frozen.size > 0 && '+old)
    old='component.length <= (options.maxClosureSize ?? 3) &&'
    assert s.count(old)==1
    s=s.replace(old,'paired.size > 0 && '+old)
    p.write_text(s)
elif candidate!='current':
    raise ValueError(candidate)
print('CONTROL_CANDIDATE:'+candidate)
