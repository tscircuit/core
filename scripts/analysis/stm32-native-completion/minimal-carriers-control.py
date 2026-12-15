from pathlib import Path
import subprocess,sys
root=Path(sys.argv[2]);lib=root/'lib';mode=sys.argv[1]
for path in subprocess.check_output(['git','diff','--name-only','--','lib'],cwd=root,text=True).splitlines():
 (root/path).write_bytes(subprocess.check_output(['git','show','6608d6fe784542343e22ce5b0b1d033df5edb59a:'+path],cwd=root))
p=lib/'route-surface-bridge-on-carriers.ts';s=p.read_text();s=s.replace('  options,\n}: {','  options,\n  onCandidate,\n}: {');s=s.replace('  options: SurfaceBridgeOptions\n','  options: SurfaceBridgeOptions\n  onCandidate?: (candidate: SurfaceBridgeRoute) => void\n');assert s.count('    if (!candidate) continue\n')==1;s=s.replace('    if (!candidate) continue\n','    if (!candidate) continue\n    onCandidate?.(candidate)\n');p.write_text(s)
p=lib/'negotiate-surface-routes.ts';s=p.read_text();marker='/** Negotiate complete owned surface approaches';assert s.count(marker)==1
s=s.replace(marker,'function getOrientedSurfaceBridgeRoute(route: SurfaceBridgeRoute,reverse: boolean): SurfaceBridgeRoute {\n if (!reverse) return route\n return {...route,carrier:{...route.carrier,route:[...route.carrier.route].reverse()},escapes:[...route.escapes].reverse()}\n}\n\n'+marker)
marker='    const result = yield* routeSurfaceBridgeOnCarriers({';assert s.count(marker)==1;s=s.replace(marker,'    const alternatives: SurfaceBridgeRoute[] = []\n'+marker);s=s.replace('      connection: reversed,\n      options:','      connection: reversed,\n      onCandidate: (route) => alternatives.push(route),\n      options:')
start=s.index('    const value = candidate(\n      reverse');end=s.index('    searches.set(key, value)',start);s=s[:start]+'    const value = candidate(getOrientedSurfaceBridgeRoute(result,reverse))\n    remember(index,value)\n    for(const route of alternatives)if(route!==result)remember(index,candidate(getOrientedSurfaceBridgeRoute(route,reverse)))\n'+s[end:];p.write_text(s)
if mode=='retain_first_domain':
 p=lib/'plan-shared-pair-corridors.ts';s=p.read_text();marker='    const search = runBoundedRouting(';assert s.count(marker)==1;s=s.replace(marker,'    const proposalSteps = domains[index].length === 0 ? 60000 : 6000\n'+marker);s=s.replace('      6000,\n','      proposalSteps,\n');p.write_text(s)
print('MINIMAL_ORIGINAL_BUS_CARRIER_DOMAIN_CONTROL',mode)
