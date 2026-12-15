from pathlib import Path
import subprocess,sys
mode=sys.argv[1];root=Path(sys.argv[2]);lib=root/'lib'
def original(name):return subprocess.check_output(['git','show','6608d6fe784542343e22ce5b0b1d033df5edb59a:lib/'+name],cwd=root,text=True)
p=lib/'route-surface-bridge-on-carriers.ts';s=original(p.name);old='const soft = options.softTraces ?? []';assert s.count(old)==1;s=s.replace(old,'const soft = [...(options.softTraces ?? []), ...(input.routingAccessGuides ?? [])]');s=s.replace('{ ...options, history },','{ ...options, history, softTraces: soft },');p.write_text(s)
p=lib/'plan-shared-pair-corridors.ts'
if mode=='original_carrier_order':
 s=original(p.name);marker='    const search = runBoundedRouting(';assert s.count(marker)==1;s=s.replace(marker,'    const proposalSteps = domains[index].length === 0 ? 60000 : 6000\n'+marker);s=s.replace('      6000,\n','      proposalSteps,\n')
else:s=p.read_text().replace('proposalSteps = Infinity','proposalSteps = 60000')
p.write_text(s)
p=lib/'bus-lanes-pipeline-solver.ts';s=p.read_text();old='buses.length > 1 || hasMaxBusLength || !!this.routingInput.traces?.length';assert s.count(old)==1;p.write_text(s.replace(old,'buses.length > 1 || hasMaxBusLength || this.canNegotiateGeneratedSites'))
print('STM32_ORIGINAL_CARRIER_CONTROL',mode)
