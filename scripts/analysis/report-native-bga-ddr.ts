import { readFileSync } from "node:fs"
const rows = ["base", "head"].map(side => JSON.parse(readFileSync(`../results/${side}/public.json`, "utf8")))
const [before, after] = rows
const lostHard = before.constraints.filter(c => (c.severity ?? "error") === "error" && c.status === "met" && after.constraints.find(a=>a.name===c.name)?.status!=="met").length
for (const [index,row] of rows.entries()) {
  const hard = row.constraints.filter(c => (c.severity ?? "error") === "error")
  console.log("NATIVE_BGA_SAFE_RESULT:"+JSON.stringify({side:index===0?"base":"head",circuit:row.circuit,status:row.status,connected:row.connected,requested:row.requested,seconds:row.seconds,peakMiB:row.peakMiB,physicalFindings:row.physicalFindings,geometryErrors:row.geometryErrors,hardMet:hard.filter(c=>c.status==="met").length,hardTotal:hard.length,copperHash:row.copperHash,arHash:row.packages["@tscircuit/capacity-autorouter"].sha256,coreHash:row.packages["@tscircuit/core"].sha256,constraints:hard.map(c=>({status:c.status,assessmentOnly:c.assessmentOnly??false,lengthReference:c.lengthReference,minLength:c.minLength,maxLength:c.maxLength,maxLengthSkew:c.maxLengthSkew,actualSkewMm:c.actualSkewMm,marginMm:c.marginMm}))}))
}
const accepted = before.fixtureHash===after.fixtureHash && before.userTsxHash===after.userTsxHash && before.benchmarkRevision===after.benchmarkRevision && after.connected>=before.connected && after.physicalFindings<=before.physicalFindings && after.geometryErrors<=before.geometryErrors && lostHard===0
console.log("NATIVE_BGA_SAFE_ACCEPTANCE:"+JSON.stringify({circuit:after.circuit,accepted,lostHard,sameCopper:before.copperHash===after.copperHash}))
if(!accepted) throw Error("DDR connectivity, physical or enforced matching regression")
