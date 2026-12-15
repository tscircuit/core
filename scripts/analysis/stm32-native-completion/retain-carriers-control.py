from pathlib import Path
import subprocess,sys
root=Path(sys.argv[2]);lib=root/'lib'
if sys.argv[1]=='retain_refined':
 subprocess.check_call([sys.executable,str(Path(__file__).parent/'reuse-bga14-control.py'),'refinement',str(root)])
else:
 p=lib/'bus-lanes-pipeline-solver.ts';s=p.read_text();old='buses.length > 1 || hasMaxBusLength || !!this.routingInput.traces?.length';assert s.count(old)==1;p.write_text(s.replace(old,'buses.length > 1 || hasMaxBusLength || this.canNegotiateGeneratedSites'))
 p=lib/'plan-shared-pair-corridors.ts';s=p.read_text();assert s.count('proposalSteps = Infinity')==1;p.write_text(s.replace('proposalSteps = Infinity','proposalSteps = 60000'))
print('RETAIN_ALL_ALREADY_FOUND_CARRIER_ALTERNATIVES',sys.argv[1])
