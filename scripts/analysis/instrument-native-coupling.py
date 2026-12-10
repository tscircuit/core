"""Observe completed root Bus output; never export PCB geometry or net IDs."""
from pathlib import Path
for side in ['base','head']:
    p=Path(f'{side}-bus/lib/bus-lanes-pipeline-solver.ts')
    source=p.read_text()
    imports='''import { measureSignalPath } from "./measure-signal-path"
import { pairCouplingReports } from "./pair-coupling"
import { validateRoutedCopperDrc } from "@tscircuit/fanout-solver"
'''
    probe='''
    const input = this.input
    if (input.connections.some(c => c.pointsToConnect.length > 2) &&
        input.differentialPairs?.length === 4 &&
        input.differentialPairs.every(pair => pair.maxUncoupledLength !== undefined)) {
      const traces = [...(input.traces ?? []), ...this.traces]
      const paths = input.connections.flatMap(c => c.pointsToConnect.slice(1).map(to => ({connectionName:c.name,from:c.pointsToConnect[0],to})))
      const connected = paths.filter(path => measureSignalPath({input,traces,...path}) !== null).length
      const bounds = [...busLengthReports(input,this.traces).filter(r => r.toleranceMm !== null), ...pairLengthReports(input,this.traces)]
      const coupling = pairCouplingReports(input,this.traces)
      const drc = validateRoutedCopperDrc({inputSrj:input,routedSrj:{...input,traces},clearance:input.minTraceToPadEdgeClearance,allowBlindAndBuriedVias:input.allowBlindAndBuriedVias ?? false})
      const conductors = coupling.flatMap(r => r.conductors)
      console.log("CORE_COUPLED_NATIVE_BUS:"+JSON.stringify({requested:paths.length,connected,skewRequested:bounds.length,skewMet:bounds.filter(r=>r.matched).length,pairsRequested:coupling.length,pairsMet:coupling.filter(r=>r.matched).length,maxUncoupledMm:Math.max(...conductors.map(c=>c.uncoupledLengthMm)),coupledPercentRange:[Math.min(...conductors.map(c=>c.coupledFraction))*100,Math.max(...conductors.map(c=>c.coupledFraction))*100],physicalFindings:drc.issues.length}))
    }
'''
    marker='  private finishSolved(): void {\n'
    assert source.count(marker)==1
    p.write_text(imports+source.replace(marker,marker+probe))
