from pathlib import Path
p=Path('bus/lib/route-surface-bridge.ts');s=p.read_text()
marker='export interface SurfaceBridgeOptions {'
s=s.replace(marker,'''const observed = (globalThis as any).__ddrSurfaceCounts = {
  starts: 0, expansions: 0, goals: 0, accepted: 0, pieceBlocked: 0,
  pieceSelfClearance: 0, unconventional: 0, selfShort: 0, viaSpacing: 0,
}

'''+marker)
old='): Generator<void, SurfaceBridgeRoute | null> {\n  const physical'
assert s.count(old)==1;s=s.replace(old,'): Generator<void, SurfaceBridgeRoute | null> {\n  observed.starts++\n  const physical')
s=s.replace('    if (++expanded % 64 === 0) yield','    observed.expansions++\n    if (++expanded % 64 === 0) yield')
s=s.replace('      const result = materialize(','      observed.goals++\n      const result = materialize(')
s=s.replace('        return result\n    }','        { observed.accepted++; return result }\n    }',1)
old='''    if (
      !scene.pathVisible(bevel) ||
      !routedPathIsSelfClear(
        bevel,
        width +
          (input.minTraceToPadEdgeClearance ??
            input.defaultObstacleMargin ??
            0.075),
      )
    )
      return false'''
assert s.count(old)==1
s=s.replace(old,'''    if (!scene.pathVisible(bevel)) { observed.pieceBlocked++; return false }
    if (!routedPathIsSelfClear(bevel, width + (input.minTraceToPadEdgeClearance ?? input.defaultObstacleMargin ?? 0.075))) {
      observed.pieceSelfClearance++; return false
    }''')
old='''  if (
    !routeAnglesAreConventional([joined]) ||
    surfaceBridgeSelfShorts(input, connection, joined)
  )
    return null'''
assert s.count(old)==1
s=s.replace(old,'''  if (!routeAnglesAreConventional([joined])) { observed.unconventional++; return null }
  if (surfaceBridgeSelfShorts(input, connection, joined)) { observed.selfShort++; return null }''')
p.write_text(s)
p=Path('bus/lib/negotiate-surface-routes.ts');s=p.read_text()
marker='export interface SurfaceNegotiationOptions {'
s=s.replace(marker,'''const observedNegotiation = (globalThis as any).__ddrNegotiationCounts = {
  starts: 0, targets: 0, initialTarget: -1, rounds: 0, conflicts: -1,
  bestConflicts: -1, closureSize: 0, closureAttempts: 0, stage: "start",
}

'''+marker)
s=s.replace('  const paired = new Set(','  observedNegotiation.starts++\n  const paired = new Set(',1)
s=s.replace('  for (let index = 0; index < targets.length; index++) {\n    if (current[index]) continue','  observedNegotiation.targets = targets.length\n  observedNegotiation.stage = "initial"\n  for (let index = 0; index < targets.length; index++) {\n    observedNegotiation.initialTarget = index\n    if (current[index]) continue')
s=s.replace('  let selected = select()','  observedNegotiation.stage = "negotiate"\n  let selected = select()',1)
s=s.replace('    if (!active.length) return compose(current as Candidate[])','    observedNegotiation.rounds = round\n    observedNegotiation.conflicts = active.length\n    observedNegotiation.bestConflicts = bestCount\n    if (!active.length) return compose(current as Candidate[])',1)
s=s.replace('  function* repairClosure(component: number[]): Generator<void, boolean> {','  function* repairClosure(component: number[]): Generator<void, boolean> {\n    observedNegotiation.stage = "closure"\n    observedNegotiation.closureSize = component.length\n    observedNegotiation.closureAttempts++')
p.write_text(s)
