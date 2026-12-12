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
 const expectedCore=side==="base"?"27b241a32d2093ea1e1e4e0ab23ac6168d40635fb47bfd878f073364400aa848":"d1ac60d1fe9ac172a26f0a95fd50a4973405cf50c8ffabd19431f385da57978a"
 if(digest(core)!==expectedCore||digest(ar)!=="652b32a6e58ba46726a66bedf6e98f1a68ef04ee249efd5e6ba1fa9476aeb18d")throw Error("Executed bundles differ from the verified source-build artifacts")
 rows.push({side,coreHash:digest(core),arHash:digest(ar),coreInode:statSync(core).ino,arInode:statSync(ar).ino})
}
if(rows[0].arHash!==rows[1].arHash||rows[0].coreHash===rows[1].coreHash||rows[0].coreInode===rows[1].coreInode||rows[0].arInode===rows[1].arInode)throw Error("Control is not isolated")
console.log("ISOLATED_BOX_BOUND_RUNTIME:"+JSON.stringify(rows))
