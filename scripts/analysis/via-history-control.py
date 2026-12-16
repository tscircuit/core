from pathlib import Path
import sys
root=Path(sys.argv[1]);lib=root/'lib'
p=lib/'route-surface-bridge-on-carriers.ts';s=p.read_text()
a=s.index('    let history = options.history');b=s.index('    const candidate = yield* routeSurfaceBridge(',a)
s=s[:a]+s[b:];assert s.count('      { ...options, history },')==1;s=s.replace('      { ...options, history },','      options,');p.write_text(s)
p=lib/'route-surface-bridge.ts';s=p.read_text();s='import { getSurfaceHistoryCost, type SurfaceHistoryContext } from "./get-surface-history-cost"\n'+s
a=s.index('  const edgeCostFactor =');b=s.index('    if (!hasSoft || !softPenalty) return 1 + historic',a)
new="""  const history = options.history
  let historyContext: SurfaceHistoryContext | undefined
  let historyLayers = [0, 1]
  if(history) {
    historyContext = {
      history,
      columns: Math.ceil((history.bounds.maxX - history.bounds.minX) / history.step) + 1,
      rows: Math.ceil((history.bounds.maxY - history.bounds.minY) / history.step) + 1,
    }
    if(history.layerNames) historyLayers = layers.map(layer => history.layerNames!.indexOf(layer))
  }
  const edgeCostFactor = (
    layer: number,
    cell: number,
    direction: number,
    next: number,
  ) => {
    let historic = 0
    if(historyContext) historic = getSurfaceHistoryCost({point:point(next),layerIndex:historyLayers[layer]},historyContext)
"""
s=s[:a]+new+s[b:]
a=s.index('  const landingPenalty = (cell: number) => {');b=s.index('    if (!softLands || !softPenalty) return 0',a)
s=s[:b]+"""    let cost = 0
    if(historyContext) cost = viaPenalty * getSurfaceHistoryCost({point:point(cell)},historyContext)
"""+s[b:]
s=s.replace('    if (!softLands || !softPenalty) return 0','    if (!softLands || !softPenalty) return cost')
assert s.count('    return softLands[cell] === 1 ? 0 : softPenalty')==1
s=s.replace('    return softLands[cell] === 1 ? 0 : softPenalty','    if (softLands[cell] !== 1) cost += softPenalty\n    return cost')
p.write_text(s)
(lib/'get-surface-history-cost.ts').write_text(Path('analysis/scripts/analysis/get-surface-history-cost.prototype.ts').read_text())
