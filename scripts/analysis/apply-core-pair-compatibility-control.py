from pathlib import Path
import os
variant=os.environ['VARIANT']
if variant=='old-pair':
    Path('head-bus/lib/coupled-pair-routing.ts').write_bytes(Path('base-bus/lib/coupled-pair-routing.ts').read_bytes())
elif variant=='old-finish':
    p=Path('head-bus/lib/finish-surface-timing.ts');s=p.read_text()
    old='(policy.preserveTiming || coupled.has(trace.connection_name!))'
    assert s.count(old)==1;p.write_text(s.replace(old,'policy.preserveTiming'))
elif variant!='current':
    raise ValueError(variant)
print('CORE_COMPATIBILITY_CONTROL:'+variant)
