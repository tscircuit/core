import os
from pathlib import Path

mode = os.environ['SOURCE_MODE']
if mode == 'context_per_bus_layers':
    p = Path('../bus/lib/bus-lanes-pipeline-solver.ts')
    s = p.read_text()
    old = 'import { effectiveCarrierLayers } from "./effective-carrier-layers"'
    assert s.count(old) == 1
    s = s.replace(old, 'import { effectiveCarrierLayers, explicitlyAllowsCarrierLayer } from "./effective-carrier-layers"')
    old = 'this.routingInput.allowedLayers?.includes(point.layer)'
    assert s.count(old) == 1
    s = s.replace(old, 'explicitlyAllowsCarrierLayer(this.routingInput, connection, point.layer)')
    old = 'layer !== via.from_layer ||\n              this.routingInput.allowedLayers?.includes(layer)'
    assert s.count(old) == 1
    s = s.replace(old, 'layer !== via.from_layer ||\n              explicitlyAllowsCarrierLayer(this.routingInput, connection, layer)')
elif mode == 'context_soft_lengths':
    p = Path('../bus/lib/negotiate-lanes.ts')
    s = p.read_text()
    old = '              maxLength: limits.get(connection.name),'
    assert s.count(old) == 1
    s = s.replace(old, '              maxLength: hardLengthLimitsMm.get(connection.name),')
else:
    raise ValueError('Unknown source control')
p.write_text(s)
