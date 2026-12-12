import os
from pathlib import Path

mode = os.environ['SOURCE_MODE']
if mode == 'context_conditional_routes':
    p = Path('../bus/lib/negotiate-lanes.ts')
    s = p.read_text()
    old = '''      missing > 0 &&
      missing <= 3 &&
      (!flexibleTerminals || hasLengthConstraints(input)) &&'''
    assert s.count(old) == 1
    s = s.replace(old, '''      missing > 0 &&
      (!flexibleTerminals || hasLengthConstraints(input)) &&''')
elif mode == 'context_layer_retry_reserve':
    p = Path('../bus/lib/bus-lanes-pipeline-solver.ts')
    s = p.read_text()
    old = 'this.options.maxSearchIterations ?? Math.max(1, remaining - reserve),'
    assert s.count(old) == 1
    s = s.replace(old, 'this.options.maxSearchIterations ?? Math.max(1, Math.floor((remaining - reserve) / Math.max(1, this.routingInput.layerCount - this.attempt))),')
else:
    raise ValueError('Unknown recovery control')
p.write_text(s)
