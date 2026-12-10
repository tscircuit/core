const records=[]
const reports=[]
for(const side of ["base-autorouter","autorouter"]){
  const result=await Bun.file(`${side}/benchmark-result.json`).json()
  reports.push(result)
  for(const row of result.tests){
    records.push({side,sample:row.sampleNumber,solved:row.didSolve,timeout:row.didTimeout,physical:row.drcErrorCount,drcPassed:row.relaxedDrcPassed,seconds:row.elapsedTimeMs/1000,peakMiB:row.peakRssBytes/1024/1024,vias:row.viaCount,lint:row.traceLintIssueCounts})
  }
}
const regressions=[]
for(const before of records.filter(row=>row.side==="base-autorouter")){
  const after=records.find(row=>row.side==="autorouter"&&row.sample===before.sample)
  if(!after)throw Error("Missing head sample")
  if(before.vias!==after.vias)regressions.push({sample:before.sample,kind:"via count changed outside native routing"})
  if(JSON.stringify(before.lint)!==JSON.stringify(after.lint))regressions.push({sample:before.sample,kind:"lint changed outside native routing"})
  if(before.solved&&!after.solved)regressions.push({sample:before.sample,kind:"solve"})
  if(before.drcPassed&&!after.drcPassed)regressions.push({sample:before.sample,kind:"DRC"})
}
const report={records,regressions,summary:reports.map(result=>result.summary),accepted:records.length===32&&regressions.length===0}
await Bun.write("public-dataset18.json",JSON.stringify(report,null,2))
console.log("NATIVE_JOINT_DATASET18:"+JSON.stringify(report))
if(!report.accepted)throw Error("Dataset18 acceptance did not pass")
