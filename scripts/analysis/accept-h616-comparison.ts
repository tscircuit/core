import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {pairCouplingReports} from '../../../measurement/lib/pair-coupling.ts'
const id=process.env.CIRCUIT!
const [base,head]=['base','head'].map(side=>JSON.parse(readFileSync(`../results/${side}/public.json`,'utf8')))
if(head.connected<base.connected||head.physicalFindings>base.physicalFindings||head.geometryErrors>base.geometryErrors) throw Error('Connectivity or physical regression')
for(const prior of base.constraints.filter(c=>c.status==='met')){
 const current=head.constraints.find(c=>c.name===prior.name)
 if(current?.status!=='met') throw Error(`Timing regression: ${prior.name}`)
}
console.log('H616_ALL_TEN_ACCEPTANCE:'+JSON.stringify({circuit:id,connected:[base.connected,head.connected],sameCopper:base.copperHash===head.copperHash,seconds:[base.seconds,head.seconds]}))
if(id==='h616'){
 const control=JSON.parse(readFileSync('../results/control/public.json','utf8'))
 if(control.connected===53&&control.status==='passed')throw Error('Solver-only control also passes; investigate attribution')
 const means=head.constraints.filter(c=>['ADDR_LEN','L_BYTE_LANE_LEN','H_BYTE_LANE_LEN'].includes(c.name))
 if(head.connected!==53||head.physicalFindings!==0||head.geometryErrors!==0||means.length!==3||means.some(c=>c.status!=='met'))throw Error('H616 target not met')
 for(const side of ['base','head']){
  const dir=`../results/${side}/h616`
  const circuit=JSON.parse(readFileSync(`${dir}/circuit.json`,'utf8'))
  const input=JSON.parse(readFileSync(`${dir}/phase-1-start.srj.json`,'utf8'))
  const coupling=pairCouplingReports(input,circuit.filter(e=>e.type==='pcb_trace'))
  console.log('ACCEPTED_H616_COUPLING:'+JSON.stringify({side,coupling}))
  if(side==='head'&&(coupling.length!==3||coupling.some(p=>!p.matched)))throw Error('Coupling target not met')
  const {convertCircuitJsonToPcbSvg}=await import('../.runtime/base/node_modules/circuit-to-svg')
  const svg=convertCircuitJsonToPcbSvg(circuit,{width:1000,height:1200})
  writeFileSync(`../results/${side}/accepted-h616.svg`,svg)
  console.log('H616_ACCEPTED_SVG:'+JSON.stringify({side,gzipBase64:gzipSync(Buffer.from(svg)).toString('base64')}))
 }
}
