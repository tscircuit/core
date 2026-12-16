from pathlib import Path
import sys
root=Path(sys.argv[1]);lib=root/'lib/utils/autorouting'
p=lib/'GenericLocalAutorouter.ts';s=p.read_text();old='  getComputeCostSummary?(): AutorouterComputeCostSummary | undefined';assert s.count(old)==1;s=s.replace(old,old+'\n\n  getPendingRoutingTraces?(): SimplifiedPcbTrace[]');p.write_text(s)
p=lib/'BusLanesAutorouter.ts';s=p.read_text();old='  solveSync(): SimplifiedPcbTrace[] {';assert s.count(old)==1;s=s.replace(old,'  getPendingRoutingTraces(): SimplifiedPcbTrace[] {\n    return this.solver.pendingRoutingPlan?.traces ?? []\n  }\n\n'+old);p.write_text(s)
(lib/'prepare-pending-routing-traces.ts').write_text('''import { getAccumulatedPcbTracesWithStageOutputReplacements } from "lib/components/primitive-components/Group/get-accumulated-pcb-traces-with-stage-output-replacements"
import type { SimpleRouteJson, SimplifiedPcbTrace } from "./SimpleRouteJson"

/** Plans remain movable and unpublished until their declared request runs. */
export function preparePendingRoutingTraces({
  input,
  traces,
}: {
  input: SimpleRouteJson
  traces: SimplifiedPcbTrace[]
}): { input: SimpleRouteJson; used: SimplifiedPcbTrace[]; remaining: SimplifiedPcbTrace[] } {
  const names = new Set(input.connections.map((connection) => connection.name))
  const used = traces.filter((trace) => trace.connection_name && names.has(trace.connection_name)).map((trace) => ({ ...trace, isFixed: false }))
  const remaining = traces.filter((trace) => !trace.connection_name || !names.has(trace.connection_name))
  return {
    input: { ...input, traces: getAccumulatedPcbTracesWithStageOutputReplacements({ accumulatedPcbTraces: input.traces ?? [], stageOutputPcbTraces: used }) },
    used,
    remaining,
  }
}
''')
p=root/'lib/components/primitive-components/Group/Group.ts';s=p.read_text()
old='    const fixedTraceIds = new Set(manualPcbTraceIds)';assert s.count(old)==1;s=s.replace(old,old+'\n    let pendingRoutingTraces: SimplifiedPcbTrace[] = []')
s='import { preparePendingRoutingTraces } from "lib/utils/autorouting/prepare-pending-routing-traces"\n'+s
old='      const getPrecomputedRoutingResult = usesPreviousStageOutput';assert s.count(old)==1;s=s.replace(old,'''      const pendingPlan = preparePendingRoutingTraces({ input: simpleRouteJson, traces: pendingRoutingTraces })
      simpleRouteJson = pendingPlan.input
      pendingRoutingTraces = pendingPlan.remaining

'''+old)
old='        let transformedSimpleRouteJson =';assert s.count(old)==1;s=s.replace(old,'''        traces = getAccumulatedPcbTracesWithStageOutputReplacements({ accumulatedPcbTraces: pendingPlan.used, stageOutputPcbTraces: traces })
        pendingRoutingTraces.push(...(autorouter?.getPendingRoutingTraces?.() ?? []))
        console.log("AUTOMATIC_ROUTING_PLAN_HANDOFF:"+JSON.stringify({used:pendingPlan.used.length,pending:pendingRoutingTraces.length,newOutput:traces.length}))

'''+old);p.write_text(s)
print('Automatic solver-produced plans handed to their normal future Core stage; no board/time/rule/fixture edits')
