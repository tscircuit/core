from pathlib import Path
import subprocess,sys
mode=sys.argv[1];root=Path(sys.argv[2]);lib=root/'lib'
p=lib/'plan-shared-pair-corridors.ts';s=subprocess.check_output(['git','show','6608d6fe784542343e22ce5b0b1d033df5edb59a:lib/plan-shared-pair-corridors.ts'],cwd=root,text=True)
if mode=='original_order_first_domain':
 marker='    const search = runBoundedRouting(';assert s.count(marker)==1;s=s.replace(marker,'    const proposalSteps = domains[index].length === 0 ? 60000 : 6000\n'+marker)
 marker='      6000,\n';assert s.count(marker)==1;s=s.replace(marker,'      proposalSteps,\n')
p.write_text(s)
p=lib/'bus-lanes-pipeline-solver.ts';s=p.read_text();old='buses.length > 1 || hasMaxBusLength || !!this.routingInput.traces?.length';assert s.count(old)==1;p.write_text(s.replace(old,'buses.length > 1 || hasMaxBusLength || this.canNegotiateGeneratedSites'))
print('STM32_ORIGINAL_ORDER_CONTROL',mode)
