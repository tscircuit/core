import{readFileSync}from"node:fs"
import{createHash}from"node:crypto"
const input=JSON.parse(readFileSync("../capture/head/h616/phase-1-start.srj.json","utf8"))
const completed=JSON.parse(readFileSync("../capture/head/h616/phase-2-start.srj.json","utf8"))
const fixture=JSON.stringify({input,traces:completed.traces})
console.log("H616_COUPLING_FIXTURE:"+JSON.stringify({sha256:createHash("sha256").update(fixture).digest("hex"),gzipBase64:Buffer.from(Bun.gzipSync(Buffer.from(fixture))).toString("base64")}))
