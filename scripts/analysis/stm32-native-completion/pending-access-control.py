from pathlib import Path
import sys
mode=sys.argv[1];root=Path(sys.argv[2]);lib=root/'lib'
p=lib/'bus-lanes-pipeline-solver.ts';s=p.read_text();old='buses.length > 1 || hasMaxBusLength || !!this.routingInput.traces?.length';assert s.count(old)==1;p.write_text(s.replace(old,'buses.length > 1 || hasMaxBusLength || this.canNegotiateGeneratedSites'))
p=lib/'plan-shared-pair-corridors.ts';s=p.read_text();assert s.count('proposalSteps = Infinity')==1;s=s.replace('proposalSteps = Infinity','proposalSteps = 60000')
if mode in ['pair_guides','all_guides']:
 old='          copper: [],\n          penalty: 0,'
 new='          copper: fixedCopper({ ...local, obstacles: [], traces: local.routingAccessGuides ?? [] }),\n          penalty: 20,'
 assert s.count(old)==1;s=s.replace(old,new)
p.write_text(s)
if mode in ['core_future','all_guides']:
 p=root.parent/'candidate-core/lib/components/primitive-components/Group/Group.ts';s=p.read_text();marker='      const simplificationHasNoTraceInput = Boolean(';assert s.count(marker)==1
 s=s.replace(marker,'      if (localAutorouterStrategy.name === "bus_lanes") {\n        const requestedNames = new Set(simpleRouteJson.connections.map(connection => connection.name))\n        simpleRouteJson = {\n          ...simpleRouteJson,\n          ...{ pendingRoutingAccess: [{ connections: baseSimpleRouteJson.connections.filter(connection => !requestedNames.has(connection.name)) }] },\n        }\n      }\n\n'+marker);p.write_text(s)
print('STM32_PENDING_ACCESS_CONTROL',mode)
