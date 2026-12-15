import { createHash } from "node:crypto"
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
const root=process.env.GITHUB_WORKSPACE!
const base=resolve(root,"base"),head=resolve(root,"head")
const {prepareDataset31Samples}=await import(base+"/benchmarks/prepare-dataset31.ts")
const {runSampleProcess}=await import(base+"/benchmarks/run-sample-process.ts")
const samples=await prepareDataset31Samples(["26-k230-top-center"],resolve(root,"inputs"))
if(samples.length!==1)throw Error("Expected the unchanged K230 case")
const sample=samples[0]
const hash=(value)=>createHash("sha256").update(value).digest("hex")
const inputHash=hash(JSON.stringify(sample))
const packages=[base,head].map(path=>Bun.resolveSync("@tscircuit/capacity-autorouter",path))
if(statSync(packages[0]).ino===statSync(packages[1]).ino||hash(readFileSync(packages[0]))!==hash(readFileSync(packages[1])))throw Error("Dependencies not isolated/equivalent")
mkdirSync(resolve(root,"reports"),{recursive:true})
const rows=[]
for(const side of ["base","head","head","base"]){
 const result=await runSampleProcess(sample,{concurrency:1,sampleTimeoutSeconds:120},resolve(side==="base"?base:head,"benchmarks/benchmark-worker.ts"))
 if(hash(JSON.stringify(sample))!==inputHash)throw Error("Input changed")
 const row={side,status:result.status,connections:result.connections,routed:result.routed,attempts:result.attempts,vias:result.vias,milliseconds:result.milliseconds,svgHash:result.svg?hash(result.svg):null,inputHash}
 rows.push(row);console.log("K230_BALANCED_FANOUT:"+JSON.stringify(row))
 writeFileSync(resolve(root,"reports/aggregate.json"),JSON.stringify({base:"12414dfa7272d6ac24fdde4b664f9cf4340848bc",head:"851b2ad8d3906a4f203cacc266a6cdff7b706c26",bun:Bun.version,budgetSeconds:120,workers:1,rows},null,2))
}
const completed=rows.filter(row=>row.status==="solved")
if(new Set(completed.map(row=>row.svgHash)).size>1)throw Error("Completed K230 geometry changed")
const baseCount=rows.filter(row=>row.side==="base"&&row.status==="solved").length
const headCount=rows.filter(row=>row.side==="head"&&row.status==="solved").length
console.log("K230_BALANCED_COUNTS:"+JSON.stringify({base:baseCount,head:headCount}))
if(headCount<baseCount)throw Error("K230 completion loss remains in balanced control")
