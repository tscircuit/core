from pathlib import Path
import sys

root = Path(sys.argv[1]) / 'lib'
names = {
    'route-fresh-surface-buses.ts': ['routeFreshSurfaceSeeds'],
    'route-surface-ordinary-signals.ts': ['routeSurfaceOrdinarySignals'],
    'negotiate-signal-sites.ts': ['negotiateSignalSites'],
    'finish-surface-timing.ts': ['finishSurfaceTiming'],
    'coupled-pair-routing.ts': ['routeCoupledPair'],
    'insert-native-surface-signal.ts': ['insertNativeSurfaceSignal'],
    'negotiate-surface-routes.ts': ['negotiateSurfaceRoutes'],
}
for filename, functions in names.items():
    path = root / filename
    source = path.read_text()
    for name in functions:
        marker = 'export function* ' + name + '('
        assert source.count(marker) == 1, (filename, name)
        internal = 'observed_' + name
        source = source.replace(marker, 'function* ' + internal + '(')
        source += '''
export function* NAME(...args: Parameters<typeof INTERNAL>): ReturnType<typeof INTERNAL> {
  const started = performance.now()
  const work = INTERNAL(...args)
  let steps = 0
  let result = work.next()
  console.log('NATIVE_STAGE:'+JSON.stringify({stage:'NAME',event:'begin',ms:started}))
  try {
    while (!result.done) {
      steps++
      if (steps % 100000 === 0) console.log('NATIVE_STAGE:'+JSON.stringify({stage:'NAME',event:'progress',steps,ms:performance.now(),elapsed:performance.now()-started}))
      yield result.value
      result = work.next()
    }
    console.log('NATIVE_STAGE:'+JSON.stringify({stage:'NAME',event:'end',steps,ms:performance.now(),elapsed:performance.now()-started,accepted:!!result.value}))
    return result.value
  } finally { if(!result.done)work.return(null as never) }
}
'''.replace('INTERNAL',internal).replace('NAME',name)
    path.write_text(source)
