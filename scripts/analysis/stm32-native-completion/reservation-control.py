from pathlib import Path
import subprocess,sys
mode=sys.argv[1];root=Path(sys.argv[2]);lib=root/'lib'
if mode=='dedup_only':
 for path in subprocess.check_output(['git','diff','--name-only','--','lib'],cwd=root,text=True).splitlines():
  (root/path).write_bytes(subprocess.check_output(['git','show','6608d6fe784542343e22ce5b0b1d033df5edb59a:'+path],cwd=root))
 subprocess.check_call(['git','apply',str((Path(__file__).parent/'reservation-only.patch').resolve())],cwd=root)
else:
 p=lib/'bus-lanes-pipeline-solver.ts';s=p.read_text();old='buses.length > 1 || hasMaxBusLength || !!this.routingInput.traces?.length';assert s.count(old)==1;p.write_text(s.replace(old,'buses.length > 1 || hasMaxBusLength || this.canNegotiateGeneratedSites'))
 if mode=='dedup_original_search':
  for name in ['route-surface-bridge.ts','get-surface-terminal-attachments.ts','negotiate-surface-routes.ts','plan-shared-pair-corridors.ts','route-surface-bridge-on-carriers.ts']:
   (lib/name).write_bytes(subprocess.check_output(['git','show','6608d6fe784542343e22ce5b0b1d033df5edb59a:lib/'+name],cwd=root))
  p=lib/'route-surface-bridge-on-carriers.ts';s=p.read_text();s=s.replace('const soft = options.softTraces ?? []','const soft = [...(options.softTraces ?? []), ...(input.routingAccessGuides ?? [])]');s=s.replace('{ ...options, history },','{ ...options, history, softTraces: soft },');p.write_text(s)
 else:
  p=lib/'plan-shared-pair-corridors.ts';s=p.read_text();assert s.count('proposalSteps = Infinity')==1;p.write_text(s.replace('proposalSteps = Infinity','proposalSteps = 60000'))
print('NATIVE_PAD_RESERVATION_REUSE',mode)
