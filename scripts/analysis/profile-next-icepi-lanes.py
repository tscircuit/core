import os
from pathlib import Path

mode = os.environ['SOURCE_MODE']
p = Path('../bus/lib/negotiate-lanes.ts')
s = p.read_text()
if mode == 'context_reachability':
    s = s.replace('  checkReachability = false,', '  checkReachability = true,')
old = '      for (const candidateLayer of available) {'
assert s.count(old) == 1
s = s.replace(old, old + '''
        const diagnosticStarted = performance.now()
        console.log("LANE_START:" + JSON.stringify({name: connection.name, visit, candidateLayer, routed: routed.size, limit: limits.get(connection.name)}))''')
old = '        if (!candidateSearch.solved) continue'
assert s.count(old) == 1
s = s.replace(old, '''        console.log("LANE_END:" + JSON.stringify({name: connection.name, visit, candidateLayer, solved: candidateSearch.solved, expanded: candidateSearch.expanded, ms: performance.now() - diagnosticStarted}))
''' + old)
p.write_text(s)
if mode == 'context_cohorts':
    p = Path('../bus/lib/bus-lanes-pipeline-solver.ts')
    s = p.read_text()
    old = '''    const balancedCohorts =
      this.attempt === 0 &&
      (this.routingInput.buses ?? []).every(
        (bus) => bus.connectionNames.length <= layerShare,
      )'''
    assert s.count(old) == 1
    s = s.replace(old, '    const balancedCohorts = this.attempt === 0')
    s = s.replace('import { effectiveCarrierLayers } from "./effective-carrier-layers"', 'import { effectiveCarrierLayers, explicitlyAllowsCarrierLayer } from "./effective-carrier-layers"')
    s = s.replace('this.routingInput.allowedLayers?.includes(point.layer)', 'explicitlyAllowsCarrierLayer(this.routingInput, connection, point.layer)')
    s = s.replace('layer !== via.from_layer ||\n              this.routingInput.allowedLayers?.includes(layer)', 'layer !== via.from_layer ||\n              explicitlyAllowsCarrierLayer(this.routingInput, connection, layer)')
    p.write_text(s)
