from pathlib import Path
import subprocess,sys
mode=sys.argv[1];root=Path(sys.argv[2]);lib=root/'lib'
if mode in ['without_optional_perf','minimal','minimal_priced']:
    for name in ['copper-index.ts','vector-scene.ts','min-heap.ts','shared-pair-spacing.ts']:
        (lib/name).write_bytes(subprocess.check_output(['git','show','6608d6fe784542343e22ce5b0b1d033df5edb59a:lib/'+name],cwd=root))
    p=lib/'route-surface-bridge.ts';s=p.read_text();start=s.index('    points = new Array<Point>(size),');end=s.index('    directions = [',start)
    s=s[:start]+'''    point = (cell: number): Point => ({
      x: minX + (cell % columns) * step,
      y: minY + Math.floor(cell / columns) * step,
    }),
'''+s[end:]
    start=s.index('  let projectedX: Float64Array');end=s.index('  const edgeCostFactor =',start)
    s=s[:start]+'''  if (history) {
    historyColumns = Math.ceil((history.bounds.maxX - history.bounds.minX) / history.step) + 1
    historyRows = Math.ceil((history.bounds.maxY - history.bounds.minY) / history.step) + 1
  }
'''+s[end:]
    start=s.index('    if (history && projectedX && projectedY)');end=s.index('    if (!hasSoft || !softPenalty)',start)
    s=s[:start]+'''    if (history) {
      const at = point(next),
        x = Math.round((at.x - history.bounds.minX) / history.step),
        y = Math.round((at.y - history.bounds.minY) / history.step)
      if (x >= 0 && x < historyColumns && y >= 0 && y < historyRows)
        historic = history.values[layer]?.[x + y * historyColumns] ?? 0
    }
'''+s[end:]
    s=s.replace('  const drillReachCells = Math.ceil((hole + holeClearance) / step) + 1\n','')
    old='''(Math.abs((firstVia % columns) - (cell % columns)) >= drillReachCells ||
        Math.abs(Math.floor(firstVia / columns) - Math.floor(cell / columns)) >=
          drillReachCells ||
        distance(point(firstVia), point(cell)) >= hole + holeClearance - 1e-8)'''
    assert old in s;s=s.replace(old,'distance(point(firstVia), point(cell)) >= hole + holeClearance - 1e-8')
    s=s.replace('''        !withinEscape(cell, current.count) ||
        current.g + span >= costs[id] - 1e-9''','''        !withinEscape(cell, current.count)''');p.write_text(s)
if mode in ['original_penalties','minimal']:
    p=lib/'negotiate-surface-routes.ts';s=p.read_text();assert s.count('softPenalty: 20,')==1;s=s.replace('softPenalty: 20,','softPenalty: 2,').replace('softPenalty: Math.min(300, 20 + round * 2)','softPenalty: Math.min(300, 5 + round * 2)');p.write_text(s)
if mode in ['original_early_pocket','minimal','minimal_priced']:
    p=lib/'negotiate-surface-routes.ts';s=p.read_text();assert s.count('      false &&\n')==1;p.write_text(s.replace('      false &&\n',''))
elif mode not in ['original_penalties','without_optional_perf']:raise ValueError('Unknown minimization control')
print('STM32_MINIMIZATION_CONTROL',mode)
