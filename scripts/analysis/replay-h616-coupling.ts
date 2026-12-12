import{readFileSync}from"node:fs"
import{createHash}from"node:crypto"
import{pairCouplingReports}from"../../../measurement/lib/pair-coupling.ts"
const input=JSON.parse(readFileSync("../capture/head/h616/phase-1-start.srj.json","utf8"))
const completed=JSON.parse(readFileSync("../capture/head/h616/phase-2-start.srj.json","utf8"))
const base=pairCouplingReports(input,completed.traces)
if(base.length!==3||base.some(p=>!p.matched||p.conductors.some(c=>c.totalLengthMm===0)))throw Error("Not the completed declared pair paths")
const expected=JSON.stringify(base)
for(let i=0;i<5;i++)pairCouplingReports(input,completed.traces)
const times=[]
for(let repeat=0;repeat<4;repeat++){
 const start=performance.now()
 for(let i=0;i<100;i++)if(JSON.stringify(pairCouplingReports(input,completed.traces))!==expected)throw Error("Unstable coupling reports")
 times.push((performance.now()-start)/1000)
}
console.log("H616_COUPLING_QUERY_CONTROL:"+JSON.stringify({control:process.env.CONTROL,traces:completed.traces.length,replaysPerRound:100,times,reportHash:createHash("sha256").update(expected).digest("hex"),reports:base}))
