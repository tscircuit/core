import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {gzipSync} from 'node:zlib'
import {pairCouplingReports} from '../../../measurement/lib/pair-coupling.ts'
const root=resolve('.runtime/base/node_modules/@tscircuit/core')
const {convertCircuitJsonToPcbSvg}=await import(Bun.resolveSync('circuit-to-svg',root))
for(const side of ['base','head','repeat']){
 const row=JSON.parse(readFileSync(`../results/${side}/public.json`,'utf8'))
 const dir=`../results/${side}/h616`
 const input=JSON.parse(readFileSync(`${dir}/phase-1-start.srj.json`,'utf8'))
 const circuit=JSON.parse(readFileSync(`${dir}/circuit.json`,'utf8'))
 const coupling=pairCouplingReports(input,circuit.filter(e=>e.type==='pcb_trace'))
 const hard=row.constraints.filter(c=>(c.severity??'error')==='error')
 const result={side,connected:row.connected,physical:row.physicalFindings,geometry:row.geometryErrors,seconds:row.seconds,peakMiB:row.peakMiB,copperHash:row.copperHash,hardMet:hard.filter(c=>c.status==='met').length,hardTotal:hard.length,coupling:coupling.map(p=>({uncoupled:p.conductors.map(c=>c.uncoupledLengthMm),metAt7_5:p.conductors.every(c=>c.uncoupledLengthMm<=7.5+1e-8)}))}
 console.log('H616_FULL_ACCEPTANCE:'+JSON.stringify(result))
 if(row.connected!==53||row.physicalFindings||row.geometryErrors)throw Error('Incomplete or physically invalid H616')
 if(side!=='base'&&(row.status!=='passed'||hard.some(c=>c.status!=='met')||coupling.length!==3||result.coupling.some(c=>!c.metAt7_5)))throw Error('H616 length/coupling target failed')
 if(side!=='repeat'){
  const svg=convertCircuitJsonToPcbSvg(circuit,{width:1000,height:1200})
  writeFileSync(`../results/${side}/accepted-h616.svg`,svg)
  const encoded=gzipSync(Buffer.from(svg)).toString('base64')
  const parts=Array.from({length:Math.ceil(encoded.length/60000)},(_,i)=>encoded.slice(i*60000,(i+1)*60000))
  parts.forEach((part,index)=>console.log('H616_ACCEPTED_SVG:'+JSON.stringify({side,index,parts:parts.length,gzipBase64:part})))
 }
}
