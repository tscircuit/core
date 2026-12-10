"""Observe accepted Bus output without changing its installed bundle or search."""
from pathlib import Path

observer = '''import { BusLanesPipelineSolver } from "@tscircuit/bus-lanes-solver"
import { measureSignalPath } from "../../bus/lib/measure-signal-path"
import { busLengthReports, pairLengthReports } from "../../bus/lib/route-lengths"
import { pairCouplingReports } from "../../bus/lib/pair-coupling"
import { validateRoutedCopperDrc } from "../../bus/node_modules/@tscircuit/fanout-solver/lib/validate-routed-copper-drc"

const prototype = BusLanesPipelineSolver.prototype
const finish = Reflect.get(prototype, "finishSolved")
if (typeof finish !== "function") throw Error("Missing existing Bus completion method")
Reflect.set(prototype, "finishSolved", function (this: BusLanesPipelineSolver) {
  Reflect.apply(finish, this, [])
  const input = this.input
  if (!this.solved || !input.connections.some(c => c.pointsToConnect.length > 2) || input.differentialPairs?.length !== 4 || !input.differentialPairs.every(pair => pair.maxUncoupledLength !== undefined)) return
  const traces = [...(input.traces ?? []), ...this.traces]
  const paths = input.connections.flatMap(c => c.pointsToConnect.slice(1).map(to => ({connectionName:c.name,from:c.pointsToConnect[0],to})))
  const bounds = [...busLengthReports(input,this.traces).filter(r => r.toleranceMm !== null), ...pairLengthReports(input,this.traces)]
  const pairs = pairCouplingReports(input,this.traces)
  const conductors = pairs.flatMap(pair => pair.conductors)
  const drc = validateRoutedCopperDrc({inputSrj:input,routedSrj:{...input,traces},clearance:input.minTraceToPadEdgeClearance,allowBlindAndBuriedVias:input.allowBlindAndBuriedVias ?? false})
  console.log("ACTUAL_PACKAGE_BUS_PROOF:"+JSON.stringify({requested:paths.length,connected:paths.filter(path => measureSignalPath({input,traces,...path}) !== null).length,generatedPaths:this.traces.length,skewRequested:bounds.length,skewMet:bounds.filter(bound => bound.matched).length,pairsRequested:pairs.length,pairsMet:pairs.filter(pair => pair.matched).length,maxUncoupledMm:Math.max(...conductors.map(c => c.uncoupledLengthMm)),coupledPercentRange:[Math.min(...conductors.map(c => c.coupledFraction))*100,Math.max(...conductors.map(c => c.coupledFraction))*100],physicalFindings:drc.issues.length}))
})
'''
Path("core/lib/private-bus-observer.ts").write_text(observer)
entry = Path("core/lib/index.ts")
source = entry.read_text()
assert 'private-bus-observer' not in source
entry.write_text('import "./private-bus-observer"\n'+source)
