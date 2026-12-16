from pathlib import Path
import os
root=Path('../candidate-bus')
p=root/'lib/coupled-pair-routing.ts'
s=p.read_text()
mode=os.environ['MODE']
if mode in ['distance_cost','distance_cost_original_handoffs','remove_native_heuristics']:
    start=s.index('    const toward = {',s.index('// Fresh native pairs must stay coupled'))
    end=s.index('    handoffChoices[end].sort',start)
    s=s[:start]+'    const cost = (point: Point) =>\n      (requirePackageCoupling ? 1 : 2) * distance(point, centers[end]) +\n      distance(point, centers[1 - end])\n'+s[end:]
if mode in ['distance_cost_original_handoffs','original_handoffs','remove_native_heuristics']:
    start=s.index('    if (nativePairPads && boundedPackageHandoffs && ids.size === 1) {')
    end=s.index('    const frame =',start)
    s=s[:start]+s[end:]
if mode=='mixed_only':
    old_condition='    if (boundedPackageHandoffs && ids.size === 1) {'
    assert s.count(old_condition)==1
    s=s.replace(old_condition,'    if (\n      boundedPackageHandoffs &&\n      ids.size === 1 &&\n      !pads.some((obstacle) => obstacle.layers.includes(layer)) &&\n      field.some((obstacle) => obstacle.layers.includes(layer))\n    ) {')
old='  return yield* routeCoupledPairTopology({ input, pair, fixed, negotiation })'
assert s.count(old)==1
s=s.replace(old,"  const started=Date.now()\n  const search=routeCoupledPairTopology({input,pair,fixed,negotiation})\n  let step=search.next(), steps=0\n  const label={pair:input.differentialPairs?.indexOf(pair),layer:input.connections.find(c=>c.name===pair.connectionNames[0])?.pointsToConnect[0].layer,bounded:pair.maxUncoupledLength!==undefined,variant:negotiation?.variant,provisional:negotiation?.allowProvisionalPairTuning}\n  console.log('PAIR_PROBE_BEGIN:'+JSON.stringify(label))\n  try {\n    while(!step.done){\n      yield\n      steps++\n      if(steps%10000===0)console.log('PAIR_PROBE_STEPS:'+JSON.stringify({...label,steps,seconds:(Date.now()-started)/1000}))\n      step=search.next()\n    }\n    return step.value\n  }finally{\n    if(!step.done)search.return(null)\n    console.log('PAIR_PROBE_END:'+JSON.stringify({...label,steps,done:step.done,accepted:Boolean(step.value),seconds:(Date.now()-started)/1000}))\n  }")
p.write_text(s)
p=root/'lib/index.ts'
p.write_text(p.read_text()+"\nimport {BusLanesPipelineSolver as ObservedBus} from './bus-lanes-pipeline-solver'\nconst observedStep=ObservedBus.prototype._step\nconst observedStates=new WeakMap<object,string>()\nObservedBus.prototype._step=function(){\n  const result=observedStep.call(this)\n  const solver=this as any\n  const key=solver.phase\n  if(observedStates.get(this)!==key||solver.iterations%10000===0){\n    observedStates.set(this,key)\n    console.log('BUS_PHASE:'+JSON.stringify({phase:key,iterations:solver.iterations,traces:solver.traces?.length,solved:solver.solved,failed:solver.failed}))\n  }\n  return result\n}\n")
print('COUPLING_ROOT_CONTROL',mode)

p=root/'lib/route-native-bga-signals.ts'
s=p.read_text();needle='  if (!prepared) return null';assert s.count(needle)==1
s=s.replace(needle,"  console.log('NATIVE_COORDINATOR_PREPARED:'+JSON.stringify({prepared:Boolean(prepared),connections:native.connections.length,retained:previous.retained.length,computed:previous.traces.length}))\n"+needle)
needle='    solver.step()\n    yield';assert s.count(needle)==1
s=s.replace(needle,"    solver.step()\n    if(solver.iterations%10000===0)console.log('NATIVE_COORDINATOR_PROGRESS:'+JSON.stringify({iterations:solver.iterations,solved:solver.solved,failed:solver.failed}))\n    yield")
needle='  if (!solver.solved) return null';assert s.count(needle)==1
s=s.replace(needle,"  console.log('NATIVE_COORDINATOR_FINISHED:'+JSON.stringify({iterations:solver.iterations,solved:solver.solved,failed:solver.failed}))\n"+needle)
p.write_text(s)
