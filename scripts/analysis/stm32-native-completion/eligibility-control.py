from pathlib import Path
import subprocess,sys
mode=sys.argv[1];root=Path(sys.argv[2]);lib=root/'lib'
p=lib/'bus-lanes-pipeline-solver.ts';s=p.read_text();old='buses.length > 1 || hasMaxBusLength || !!this.routingInput.traces?.length';assert s.count(old)==1;p.write_text(s.replace(old,'buses.length > 1 || hasMaxBusLength || this.canNegotiateGeneratedSites'))
if mode=='precise_eligibility':
    p=lib/'plan-shared-pair-corridors.ts';s=p.read_text();assert s.count('proposalSteps = Infinity')==1;p.write_text(s.replace('proposalSteps = Infinity','proposalSteps = 60000'))
elif mode in ['original_planner','original_planner_cached']:
    (lib/'plan-shared-pair-corridors.ts').write_bytes(subprocess.check_output(['git','show','6608d6fe784542343e22ce5b0b1d033df5edb59a:lib/plan-shared-pair-corridors.ts'],cwd=root))
    if mode=='original_planner_cached':(lib/'shared-pair-spacing.ts').write_bytes((Path(__file__).parent/'spacing-cache-control.ts').read_bytes())
else:raise ValueError('Unknown eligibility control')
print('STM32_ELIGIBILITY_CONTROL',mode)
