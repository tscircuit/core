from pathlib import Path
import subprocess,sys
mode=sys.argv[1];root=Path(sys.argv[2]);lib=root/'lib'
def restore(name):
 (lib/name).write_bytes(subprocess.check_output(['git','show','6608d6fe784542343e22ce5b0b1d033df5edb59a:lib/'+name],cwd=root))
for name in ['route-surface-bridge.ts','get-surface-terminal-attachments.ts']:restore(name)
p=lib/'bus-lanes-pipeline-solver.ts';s=p.read_text();old='buses.length > 1 || hasMaxBusLength || !!this.routingInput.traces?.length';assert s.count(old)==1;p.write_text(s.replace(old,'buses.length > 1 || hasMaxBusLength || this.canNegotiateGeneratedSites'))
p=lib/'plan-shared-pair-corridors.ts';s=p.read_text();assert s.count('proposalSteps = Infinity')==1;p.write_text(s.replace('proposalSteps = Infinity','proposalSteps = 60000'))
if mode in ['original_search','original_search_priced']:
 restore('negotiate-surface-routes.ts')
 restore('route-surface-bridge-on-carriers.ts')
 p=lib/'route-surface-bridge-on-carriers.ts';s=p.read_text();old='const soft = options.softTraces ?? []';assert s.count(old)==1;s=s.replace(old,'const soft = [...(options.softTraces ?? []), ...(input.routingAccessGuides ?? [])]');s=s.replace('{ ...options, history },','{ ...options, history, softTraces: soft },');p.write_text(s)
 if mode=='original_search_priced':
  p=lib/'negotiate-surface-routes.ts';s=p.read_text();assert s.count('softPenalty: 2,')==1;p.write_text(s.replace('softPenalty: 2,','softPenalty: 20,').replace('softPenalty: Math.min(300, 5 + round * 2)','softPenalty: Math.min(300, 20 + round * 2)'))
print('STM32_ORIGINAL_BRIDGE_CONTROL',mode)
