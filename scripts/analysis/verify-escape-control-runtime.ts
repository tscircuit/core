import{readFileSync,statSync}from"node:fs"
import{resolve,dirname}from"node:path"
import{createHash}from"node:crypto"
const rows=[]
for(const side of["base","head"]){
 const runtime=resolve(".runtime",side)
 const core=Bun.resolveSync("@tscircuit/core",runtime)
 const ar=Bun.resolveSync("@tscircuit/capacity-autorouter",runtime)
 if(Bun.resolveSync("@tscircuit/capacity-autorouter",dirname(core))!==ar)throw Error("Core selected a different autorouter")
 const digest=(file:string)=>createHash("sha256").update(readFileSync(file)).digest("hex")
 const expectedCore=side==="base"?"90445c54faacbc8f3e78b500e94bd94f5abca061a458a58e500135fa379a2cd7":"55facb4d0590a33ed0db95015526d6ed470947dbe4c9196aa5f4d0d57d61f4d8"
 if(digest(core)!==expectedCore||digest(ar)!=="879db0c5947581f789169f18b1c9a8942cafae3f4289e96e6dcc9f0f9f1f9514")throw Error("Executed bundles differ from the verified source-build artifacts")
 rows.push({side,coreHash:digest(core),arHash:digest(ar),coreInode:statSync(core).ino,arInode:statSync(ar).ino})
}
if(rows[0].arHash!==rows[1].arHash||rows[0].coreHash===rows[1].coreHash||rows[0].coreInode===rows[1].coreInode||rows[0].arInode===rows[1].arInode)throw Error("Control is not isolated")
console.log("ISOLATED_BOX_BOUND_RUNTIME:"+JSON.stringify(rows))
