from pathlib import Path
p=Path("core/lib/components/primitive-components/Group/Group.ts")
s=p.read_text()
a="""        if (localAutorouterStrategy.preserveOutputTraces) {
          for (const trace of traces) fixedTraceIds.add(trace.pcb_trace_id)
        }"""
b="""        if (localAutorouterStrategy.preserveOutputTraces) {
          const constrainedBusConnections = new Set([
            ...(simpleRouteJson.differentialPairs ?? []).flatMap(pair => pair.connectionNames),
            ...(simpleRouteJson.buses ?? [])
              .filter(bus => bus.minLength !== undefined || bus.maxLength !== undefined || bus.maxLengthSkew !== undefined)
              .flatMap(bus => [...bus.connectionNames, ...(bus.lengthMatchToConnectionNames ?? [])]),
          ])
          for (const trace of traces) {
            if (localAutorouterStrategy.name === "bus_lanes" &&
                !constrainedBusConnections.has(trace.connection_name) &&
                !constrainedBusConnections.has(trace.source_trace_id)) continue
            fixedTraceIds.add(trace.pcb_trace_id)
          }
        }"""
assert s.count(a)==1
p.write_text(s.replace(a,b))
