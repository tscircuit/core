import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {gzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {pairCouplingReports} from '../../../measurement/lib/pair-coupling.ts'
const rows=[]
for(const [index,side] of ['base','head','head','base'].entries()) {
 const root=`../results/${side}-${index}`
 const row=JSON.parse(readFileSync(`${root}/public.json`,'utf8'))
 const input=JSON.parse(readFileSync(`${root}/orangecrab/phase-1-start.srj.json`,'utf8'))
 const circuit=JSON.parse(readFileSync(`${root}/orangecrab/circuit.json`,'utf8'))
 const hard=row.constraints.filter(c=>(c.severity??'error')==='error')
 const coupling=pairCouplingReports(input,circuit.filter(t=>t.type==='pcb_trace'))
 if(row.connected!==50||row.physicalFindings!==0||hard.some(c=>c.status!=='met')||coupling.some(p=>!p.matched)) throw Error('Balanced OrangeCrab acceptance failed')
 const inputHash=createHash('sha256').update(JSON.stringify(input)).digest('hex')
 rows.push({...row,side,index,phaseInputHash:inputHash,coupling})
 const {convertCircuitJsonToPcbSvg}=await import(Bun.resolveSync('circuit-to-svg',resolve('.runtime/head')))
 const svg=convertCircuitJsonToPcbSvg(circuit,{width:1400,height:1000})
 writeFileSync(`${root}/accepted-orangecrab.svg`,svg)
 if(index<2)console.log('ACCEPTED_ORANGECRAB_SVG:'+JSON.stringify({side,index,gzipBase64:gzipSync(Buffer.from(svg)).toString('base64')}))
}
if(new Set(rows.map(r=>r.phaseInputHash)).size!==1)throw Error('Balanced routing inputs differ')
for(const side of ['base','head'])if(new Set(rows.filter(r=>r.side===side).map(r=>r.copperHash)).size!==1)throw Error('Repeated copper differs')
writeFileSync('../results/timing-control.json',JSON.stringify(rows,null,2))
console.log('RANGE_CLEANUP_BALANCED_TIMING:'+JSON.stringify(rows))
