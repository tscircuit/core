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
elif mode in ['terminal_layer_context', 'terminal_context_and_cleanup', 'native_dispatch_and_context']:
    original = '''        escapes: this.escapes,
        dogboneOptions,
      })'''
    assert source.count(original) == 1
    source = source.replace(original, '''        escapes: this.escapes,
        dogboneOptions,
        terminalLayers,
      })''')
    helper = Path('../bus/lib/resite-uncoupled-pair-dogbones.ts')
    probe = helper.read_text().replace('Point, SimpleRouteJson, Terminal, Trace', 'ConnectionName, Point, SimpleRouteJson, Terminal, Trace')
    original = '  pair: Pair\n}): Generator<void, boolean>'
    assert probe.count(original) == 1
    probe = probe.replace(original, '  pair: Pair\n  terminalLayers?: ReadonlyMap<ConnectionName, Terminal["layer"][]>\n}): Generator<void, boolean>')
    original = '    variant: 0,\n  })'
    assert probe.count(original) == 1
    probe = probe.replace(original, '    variant: 0,\n    terminalLayers: params.terminalLayers,\n  })')
    original = '  dogboneOptions: DogboneOptions\n}'
    assert probe.count(original) == 1
    probe = probe.replace(original, '  dogboneOptions: DogboneOptions\n  terminalLayers?: ReadonlyMap<ConnectionName, Terminal["layer"][]>\n}')
    assert probe.count('input: pairInput, pair }') == 1
    assert probe.count('input: resitedInput, pair }') == 1
    probe = probe.replace('input: pairInput, pair }', 'input: pairInput, pair, terminalLayers: params.terminalLayers }').replace('input: resitedInput, pair }', 'input: resitedInput, pair, terminalLayers: params.terminalLayers }')
    helper.write_text(probe)
    helper = Path('../bus/lib/negotiate-lanes.ts')
    lanes = helper.read_text()
    original = '          variant: visit - 1,\n        })'
    assert lanes.count(original) == 1
    lanes = lanes.replace(original, '          variant: visit - 1,\n          terminalLayers,\n        })')
    if mode == 'terminal_context_and_cleanup':
        original = '''    if (
      !deferRetainedSelfClearance &&
      input.buses?.some((bus) => bus.skewReference)
    ) {'''
        assert lanes.count(original) == 1
        lanes = lanes.replace(original, '    if (!deferRetainedSelfClearance) {')
    helper.write_text(lanes)
elif mode not in ['current', 'native_matching_dispatch']:
    raise ValueError('Unknown source control')
if mode in ['native_matching_dispatch', 'native_dispatch_and_context']:
    original = '''(!needsGroupedRouting &&
            surfaceCarrierLayers({ input, connection }).length > 0)'''
    assert source.count(original) == 1
    source = source.replace(original, 'surfaceCarrierLayers({ input, connection }).length > 0')
p.write_text(source)
