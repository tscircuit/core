from pathlib import Path

module = '''import { createHash } from "node:crypto"

export function observeNativeRoutingStage(solver, input, options, kind) {
  const hash = value => createHash("sha256").update(JSON.stringify(value)).digest("hex")
  console.log("NATIVE_STAGE_START:"+JSON.stringify({kind,inputHash:hash(input),optionsHash:hash(options),connections:input.connections.length,preloads:input.traces?.length ?? 0}))
  const step = solver.step.bind(solver)
  const start = performance.now()
  let phase = ""
  solver.step = (...args) => {
    step(...args)
    const next = solver.getCurrentPhase?.() ?? solver.phase ?? "unknown"
    if(next === phase && solver.iterations % 50000 !== 0) return
    phase = next
    console.log("NATIVE_STAGE_PROGRESS:"+JSON.stringify({kind,phase,seconds:(performance.now()-start)/1000,iterations:solver.iterations,solved:solver.solved,failed:solver.failed,traces:solver.traces?.length,accepted:solver.acceptedTraces?.length}))
  }
}
'''
assert 'writeFile' not in module
assert 'optionsHash:hash(options)' in module
Path('core/lib/private-native-phase-observer.ts').write_text(module)
p=Path('core/lib/utils/autorouting/BusLanesAutorouter.ts');s=p.read_text();a='''    this.solver = new BusLanesPipelineSolver(
      getBusLanesInputFromSrj(input),
      options,
    )''';b='''    const preparedInput = getBusLanesInputFromSrj(input)
    this.solver = new BusLanesPipelineSolver(preparedInput, options)
    observeNativeRoutingStage(this.solver, preparedInput, options, "bus")''';assert s.count(a)==1;p.write_text('import { observeNativeRoutingStage } from "../../private-native-phase-observer"\n'+s.replace(a,b))
p=Path('core/lib/utils/autorouting/CapacityMeshAutorouter.ts');s=p.read_text();a='    onSolverStarted?.({\n';assert s.count(a)==1;b='''    if ((input.traces?.length ?? 0) > 0) {
      observeNativeRoutingStage(this.solver, input, solverOptions, "remaining")
    }
'''+a;p.write_text('import { observeNativeRoutingStage } from "../../private-native-phase-observer"\n'+s.replace(a,b))
