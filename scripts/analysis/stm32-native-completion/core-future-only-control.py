from pathlib import Path
import subprocess,sys
root=Path(sys.argv[2]);core=root.parent/'candidate-core';lib=root/'lib'
for path in subprocess.check_output(['git','diff','--name-only','--','lib'],cwd=root,text=True).splitlines():
 (root/path).write_bytes(subprocess.check_output(['git','show','6608d6fe784542343e22ce5b0b1d033df5edb59a:'+path],cwd=root))
p=core/'lib/components/primitive-components/Group/Group.ts';s=p.read_text();marker='      const simplificationHasNoTraceInput = Boolean(';assert s.count(marker)==1
s=s.replace(marker,'      if (localAutorouterStrategy.name === "bus_lanes") {\n        const requestedNames = new Set(simpleRouteJson.connections.map(connection => connection.name))\n        simpleRouteJson = {\n          ...simpleRouteJson,\n          ...{ pendingRoutingAccess: [{ connections: baseSimpleRouteJson.connections.filter(connection => !requestedNames.has(connection.name)) }] },\n        }\n      }\n\n'+marker);p.write_text(s)
print('CORE_PENDING_ACCESS_WITH_UNCHANGED_BUS')
