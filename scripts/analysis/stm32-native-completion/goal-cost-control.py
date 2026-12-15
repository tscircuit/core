from pathlib import Path
import subprocess,sys
mode=sys.argv[1];root=Path(sys.argv[2]);lib=root/'lib'
p=lib/'route-surface-bridge.ts';s=p.read_text();marker='  // A freshly placed first barrel';assert s.count(marker)==1
s=s.replace(marker,'\n  const goals = new Map<number,number>()\n  for (const [plane, attachmentsByCell] of attachments[1].entries())\n    for (const [cell,path] of attachmentsByCell) {\n      const cost=getSurfaceAttachmentCost({path,plane},attachmentCostContext)\n      if(cost<(goals.get(cell)??Infinity))goals.set(cell,cost)\n    }\n  const goalSites=[...goals].map(([cell,cost])=>({x:cell%columns,y:Math.floor(cell/columns),cost}))\n  const lowerBounds=new Float64Array(size);lowerBounds.fill(-1)\n  const goalCost=(cell:number):number=>{\n    if(lowerBounds[cell]>=0)return lowerBounds[cell]\n    const x=cell%columns,y=Math.floor(cell/columns);let best=Infinity\n    for(const goal of goalSites){\n      const dx=Math.abs(x-goal.x),dy=Math.abs(y-goal.y)\n      best=Math.min(best,goal.cost+step*(Math.max(dx,dy)+(Math.SQRT2-1)*Math.min(dx,dy)))\n    }\n    return lowerBounds[cell]=best\n  }\n'+marker)
assert s.count('getSurfaceGoalDistance(point(cell), anchors[1])')==2
assert s.count('getSurfaceGoalDistance(point(current.cell), anchors[1])')==1
s=s.replace('getSurfaceGoalDistance(point(cell), anchors[1])','goalCost(cell)').replace('getSurfaceGoalDistance(point(current.cell), anchors[1])','goalCost(current.cell)');p.write_text(s)
p=lib/'bus-lanes-pipeline-solver.ts';s=p.read_text();old='buses.length > 1 || hasMaxBusLength || !!this.routingInput.traces?.length';assert s.count(old)==1;p.write_text(s.replace(old,'buses.length > 1 || hasMaxBusLength || this.canNegotiateGeneratedSites'))
if mode=='original_planner':
 (lib/'plan-shared-pair-corridors.ts').write_bytes(subprocess.check_output(['git','show','6608d6fe784542343e22ce5b0b1d033df5edb59a:lib/plan-shared-pair-corridors.ts'],cwd=root))
else:
 p=lib/'plan-shared-pair-corridors.ts';s=p.read_text();assert s.count('proposalSteps = Infinity')==1;p.write_text(s.replace('proposalSteps = Infinity','proposalSteps = '+('6000' if mode=='original_seed_initial2' else '60000')))
if mode in ['bounded_initial2','original_seed_initial2','original_planner']:
 p=lib/'negotiate-surface-routes.ts';s=p.read_text();assert s.count('softPenalty: INITIAL_SOFT_TRACE_PENALTY,')==1;p.write_text(s.replace('softPenalty: INITIAL_SOFT_TRACE_PENALTY,','softPenalty: 2,'))
print('STM32_WEIGHTED_GOAL_CONTROL',mode)
