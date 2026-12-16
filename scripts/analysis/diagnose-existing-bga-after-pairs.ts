import {readFileSync,writeFileSync} from 'node:fs'
import{createHash}from'node:crypto'
import{dirname,resolve}from'node:path'
import {BgaEscapeRoutingSolver} from '../../../bga-existing/lib/index'
import {joinSignalEscapes} from '../../../bus-head/lib/join-signal-escapes'
import {effectiveCarrierLayers} from '../../../bus-head/lib/effective-carrier-layers'
import {pairLengthReports} from '../../../bus-head/lib/route-lengths'
import {pairCouplingReports} from '../../../bus-head/lib/pair-coupling'
import {getCopperLayerNames,validateRoutedCopperDrc} from '../../../bus-head/node_modules/@tscircuit/fanout-solver'
const arEntry=resolve(import.meta.dir,'../../.runtime/head/node_modules/@tscircuit/capacity-autorouter/dist/index.js'),arSource=readFileSync(arEntry,'utf8')
if(createHash('sha256').update(arSource).digest('hex')!=='0bcbd2d747b9bc03fa52c1578a2032ce6a2a3caf851778e3f9247f42e9d80d51')throw Error('Published autorouter implementation changed')
const diagnosticEntry=dirname(arEntry)+'/native-drc-diagnostic.js';writeFileSync(diagnosticEntry,arSource+'\nexport{eae as diagnosticNativeDrcEvaluator}\n')
const {diagnosticNativeDrcEvaluator}=await import(diagnosticEntry)
const {native,state,captureMs}=JSON.parse(readFileSync(process.argv[2],'utf8'))
const fixed=[...state.retained,...state.traces].map(trace=>joinSignalEscapes(trace,state.escapes.filter(escape=>escape.connection_name===trace.connection_name)))
const paired=new Set(fixed.map(trace=>trace.connection_name)),connections=native.connections.filter(connection=>!paired.has(connection.name)),physical=getCopperLayerNames(native.layerCount)
const allowed=effectiveCarrierLayers(native,connections[0])
if(connections.some(connection=>JSON.stringify(effectiveCarrierLayers(native,connection))!==JSON.stringify(allowed)))throw Error('Unequal per-signal layer domains are unsupported by this diagnostic')
const pads=[...Map.groupBy(native.obstacles.filter(pad=>pad.shape==='circle'),pad=>JSON.stringify([pad.componentId,pad.width,pad.height,pad.layers])).values()].sort((a,b)=>b.length-a.length)[0]
const coordinates=[...new Set(pads.map(pad=>Number(pad.center.x.toFixed(8))))].sort((a,b)=>a-b),pitch=Math.round(Math.min(...coordinates.slice(1).map((x,i)=>x-coordinates[i]).filter(step=>step>1e-6))*1e6)/1e6
const seedMatching=pairLengthReports(native,fixed),seedCoupling=pairCouplingReports(native,fixed)
console.log('EXISTING_BGA_SEED:'+JSON.stringify({captureSeconds:captureMs/1000,fixed:fixed.length,ordinary:connections.length,pitch,latticePads:pads.length,latticeOrigin:pads[0].center,layers:allowed,matching:seedMatching.map(report=>report.matched),coupling:seedCoupling.map(report=>report.matched)}))
if(seedMatching.some(report=>!report.matched)||seedCoupling.some(report=>!report.matched))throw Error('Captured seed does not satisfy the original pair constraints')
const evaluateNative=diagnosticNativeDrcEvaluator({inputSrj:native,srjWithPointPairs:native,includeBoardClearance:true,clearanceTolerance:1e-9,drcOptions:{traceClearance:native.minTraceToPadEdgeClearance,viaToPadClearance:native.minViaEdgeToPadEdgeClearance,viaClearance:native.minPadEdgeToPadEdgeClearance,holeClearance:native.minTraceToHoleEdgeClearance}})
const nativeSeed=evaluateNative(fixed,{includeTraceContinuity:false})
console.log('EXISTING_BGA_NATIVE_SEED_DRC:'+JSON.stringify({count:nativeSeed.errors.length,codes:Object.fromEntries([...Map.groupBy(nativeSeed.errors,issue=>issue.type)].map(([code,issues])=>[code,issues.length]))}))
const seedDrc=validateRoutedCopperDrc({inputSrj:native,routedSrj:{...native,traces:[...(native.traces??[]),...fixed]},clearance:native.minTraceToPadEdgeClearance,allowBlindAndBuriedVias:native.allowBlindAndBuriedVias})
console.log('EXISTING_BGA_SEED_DRC:'+JSON.stringify({valid:seedDrc.valid,codes:Object.fromEntries([...Map.groupBy(seedDrc.issues,issue=>issue.code)].map(([code,issues])=>[code,issues.length]))}))
for(const terminalRouting of ['reserve_vias','start_on_pad']as const){
  const input={board:{bounds:native.bounds,layerCount:native.layerCount,minTraceWidth:native.minTraceWidth,minBoardEdgeClearance:native.minBoardEdgeClearance,minPadEdgeToPadEdgeClearance:native.minPadEdgeToPadEdgeClearance,minViaHoleEdgeToViaHoleEdgeClearance:native.minViaHoleEdgeToViaHoleEdgeClearance,traceClearance:native.minTraceToPadEdgeClearance,viaToPadClearance:native.minViaEdgeToPadEdgeClearance,via:{padDiameter:native.minViaPadDiameter,holeDiameter:native.minViaHoleDiameter},obstacles:native.obstacles,connections,fixedTraces:[...(native.traces??[]),...fixed]},bga:{center:pads[0].center,pitch},pointPairs:connections,signalLayers:allowed.map(layer=>physical.indexOf(layer)),terminalRouting}
  const solver=new BgaEscapeRoutingSolver(input),start=performance.now(),availableMs=Math.max(0,120000-captureMs-4000)
  while(!solver.solved&&!solver.failed&&performance.now()-start<availableMs)solver.step()
  const routed=solver.solved?solver.getOutput():[],all=[...fixed,...routed]
  let physicalFindings:number|null=null
  if(solver.solved){const drc=await validateRoutedCopperDrc({inputSrj:native,routedSrj:{...native,traces:[...(native.traces??[]),...all]},clearance:native.minTraceToPadEdgeClearance,allowBlindAndBuriedVias:native.allowBlindAndBuriedVias});physicalFindings=drc.issues.length;const nativeDrc=evaluateNative(all,{includeTraceContinuity:false});console.log('EXISTING_BGA_NATIVE_DRC:'+JSON.stringify({terminalRouting,count:nativeDrc.errors.length,codes:Object.fromEntries([...Map.groupBy(nativeDrc.errors,issue=>issue.type)].map(([code,issues])=>[code,issues.length])),clearances:nativeDrc.errors.slice(0,12).map(issue=>({type:issue.type,actual:issue.actual_clearance??issue.actual_distance,minimum:issue.minimum_clearance??issue.minimum_distance}))}));console.log('EXISTING_BGA_DRC:'+JSON.stringify({terminalRouting,valid:drc.valid,codes:Object.fromEntries([...Map.groupBy(drc.issues,issue=>issue.code)].map(([code,issues])=>[code,issues.length]))}))}
  console.log('EXISTING_BGA_RESULT:'+JSON.stringify({terminalRouting,solved:solver.solved,failed:solver.failed,error:solver.error,seconds:(performance.now()-start)/1000,availableSeconds:availableMs/1000,routed:routed.length,requested:connections.length,stats:solver.stats,physicalFindings,matching:solver.solved?pairLengthReports(native,all).map(report=>report.matched):[],coupling:solver.solved?pairCouplingReports(native,all).map(report=>report.matched):[]}))
}
