from pathlib import Path
import subprocess,sys
root=Path(sys.argv[2]);lib=root/'lib';mode=sys.argv[1]
if mode=='inner_first_only':
 for path in subprocess.check_output(['git','diff','--name-only','--','lib'],cwd=root,text=True).splitlines():
  (root/path).write_bytes(subprocess.check_output(['git','show','6608d6fe784542343e22ce5b0b1d033df5edb59a:'+path],cwd=root))
 p=lib/'route-surface-bridge-on-carriers.ts';s=p.read_text();marker='  const conflicts = new CopperConflictIndex()';assert s.count(marker)==1;s=s.replace(marker,'  carriers.sort((a,b)=>Number(!/^inner\\d+$/.test(a))-Number(!/^inner\\d+$/.test(b)))\n'+marker);p.write_text(s)
else:
 subprocess.check_call([sys.executable,str(Path(__file__).parent/'goal-cost-control.py'),'bounded_priced',str(root)])
 p=lib/'route-surface-bridge-on-carriers.ts';s=p.read_text();s='import {getConnectionCopperOwners} from "./get-connection-copper-owners"\n'+s;s=s.replace('  const conflicts = new CopperConflictIndex()','  const owners=getConnectionCopperOwners({input,connection})\n  const conflicts = new CopperConflictIndex()');s=s.replace('fixedCopper({ ...input, obstacles: [], traces: [trace] }),','fixedCopper({ ...input, obstacles: [], traces: [trace] }).filter(copper=>!copper.owners.some(owner=>owners.has(owner))),')
 assert s.count('  let bestSearchCost = Infinity')==1;s=s.replace('  let bestSearchCost = Infinity','  let bestConflicts=Infinity\n  let bestSearchCost = Infinity');assert s.count('    if (searchCost < bestSearchCost) {')==1;s=s.replace('    if (searchCost < bestSearchCost) {','    if (count<bestConflicts || (count===bestConflicts && searchCost < bestSearchCost)) {\n      bestConflicts=count');p.write_text(s)
print('RESTORE_CONFLICT_PRIORITY_AND_RESPECT_OWNED_COPPER',mode)
