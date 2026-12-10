// Numeric observation only. The benchmark's independent exported-copper
// assessment and its original 120-second deadline remain authoritative.
import { readFileSync } from "node:fs"
const request = process.env.REQUEST
const records = ["base", "head"].map(side => {
  const log = readFileSync(`results/${side}/${process.env.BOARD}/render.log`, "utf8")
  const reports = [...log.matchAll(/CORE_COUPLED_NATIVE_BUS:(\{[^\n]*\})/g)].map(match => JSON.parse(match[1]))
  return { side, reports }
})
await Bun.write("results/native-bus-coupling.json", JSON.stringify({request,records}, null, 2))
console.log("NATIVE_CORE_BUS_COUPLING:"+JSON.stringify({request,records}))
if (request === "explicit-coupling") {
  const head = records.find(record => record.side === "head")!
  const root = head.reports.find(report => report.requested === 94)
  if (!root || root.connected !== 94 || root.skewRequested !== 6 || root.skewMet !== 6 || root.pairsRequested !== 4 || root.pairsMet !== 4 || root.physicalFindings !== 0) throw Error("The complete native coupled Bus did not pass within Core's existing deadline")
  const comparison = await Bun.file("results/comparison.json").json()
  if (comparison.records.find(record => record.side === "head").connected < 46) throw Error("Previously connected ButterStick nets were lost")
}
