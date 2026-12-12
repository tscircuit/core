from pathlib import Path

p = Path('../bus/lib/negotiate-surface-routes.ts')
s = p.read_text()
old = 'function* routeSurfaceBridgeOnCarriers({'
assert s.count(old) == 1
p.write_text(s.replace(old, 'export function* routeSurfaceBridgeOnCarriers({'))
p = Path('../bus/lib/surface-bus-shortcuts.ts')
s = p.read_text()
s = 'import { routeSurfaceBridgeOnCarriers } from "./negotiate-surface-routes"\n' + s
s = s.replace('  routeSurfaceBridge,', '  surfaceCarrierLayers,')
old = '    if (!connection || !old || !surfaceBridgeEligible(state.native, connection))'
assert s.count(old) == 1
s = s.replace(old, '''    if (!connection || !old || (!surfaceBridgeEligible(state.native, connection) && !surfaceCarrierLayers({input: state.native, connection}).length))''')
old = '''    let replacement = yield* routeSurfaceBridge(local, connection, {
      maxLength: nextCeiling,
      maxExpansions: options.maxExpansions ?? 750000,
    })'''
assert s.count(old) == 1
s = s.replace(old, '''    let replacement = yield* routeSurfaceBridgeOnCarriers({input: local, connection, options: {
      maxLength: nextCeiling,
      maxExpansions: options.maxExpansions ?? 750000,
    }})''')
old = '''      replacement = yield* routeSurfaceBridge(local, connection, {
        maxLength: ceiling,
        maxExpansions: options.maxExpansions ?? 750000,
      })'''
assert s.count(old) == 1
s = s.replace(old, '''      replacement = yield* routeSurfaceBridgeOnCarriers({input: local, connection, options: {
        maxLength: ceiling,
        maxExpansions: options.maxExpansions ?? 750000,
      }})''')
p.write_text(s)
