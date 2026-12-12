import{readFileSync,writeFileSync}from"node:fs"
const base=JSON.parse(readFileSync("../results/base/public.json","utf8"))
const head=JSON.parse(readFileSync("../results/head/public.json","utf8"))
const issues=[]
if(base.fixtureHash!==head.fixtureHash||base.userTsxHash!==head.userTsxHash||base.benchmarkRevision!==head.benchmarkRevision)issues.push("Inputs differ")
if(head.connected<base.connected)issues.push("Lost connected signals")
if(head.physicalFindings>base.physicalFindings)issues.push("New physical findings")
for(const before of base.constraints){
 const after=head.constraints.find(c=>c.name===before.name)
 if(before.status==="met"&&after?.status!=="met")issues.push("Lost timing constraint: "+before.name)
}
if(head.circuit==="h616"&&(head.connected!==53||head.constraints.some(c=>c.severity!=="warning"&&c.status!=="met")))issues.push("H616 did not complete all signals and hard length checks")
const report={circuit:head.circuit,accepted:issues.length===0,issues,sameCopper:base.copperHash===head.copperHash,base:{connected:base.connected,seconds:base.seconds,physical:base.physicalFindings},head:{connected:head.connected,seconds:head.seconds,physical:head.physicalFindings}}
writeFileSync("../results/acceptance.json",JSON.stringify(report,null,2));console.log("CLOCK_BOX_DDR_ACCEPTANCE:"+JSON.stringify(report))
if(issues.length)throw Error("Core DDR acceptance failed")
