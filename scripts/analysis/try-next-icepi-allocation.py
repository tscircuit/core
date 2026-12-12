import os
from pathlib import Path

mode = os.environ['SOURCE_MODE']
p = Path('../bus/lib/bus-lanes-pipeline-solver.ts')
source = p.read_text()
if mode == 'small_cohorts':
    original = '''    const balancedCohorts =
      this.attempt === 0 &&
      (this.routingInput.buses ?? []).every(
        (bus) => bus.connectionNames.length <= layerShare,
      )'''
    assert source.count(original) == 1
    source = source.replace(original, '    const balancedCohorts = this.attempt === 0')
elif mode == 'per_bus_pad_permissions':
    original = 'import { effectiveCarrierLayers } from "./effective-carrier-layers"'
    assert source.count(original) == 1
    source = source.replace(original, 'import { effectiveCarrierLayers, explicitlyAllowsCarrierLayer } from "./effective-carrier-layers"')
    original = 'this.routingInput.allowedLayers?.includes(point.layer)'
    assert source.count(original) == 1
    source = source.replace(original, 'explicitlyAllowsCarrierLayer(this.routingInput, connection, point.layer)')
    original = '''layer !== via.from_layer ||
              this.routingInput.allowedLayers?.includes(layer)'''
    assert source.count(original) == 1
    source = source.replace(original, '''layer !== via.from_layer ||
              explicitlyAllowsCarrierLayer(this.routingInput, connection, layer)''')
elif mode != 'current':
    raise ValueError('Unknown source control')
p.write_text(source)
