import{readFileSync,statSync}from"node:fs"
import{resolve,dirname}from"node:path"
import{createHash}from"node:crypto"
const rows=[]
for(const side of["base","head"]){
 const runtime=resolve(".runtime",side)
 const core=Bun.resolveSync("@tscircuit/core",runtime)
 const ar=Bun.resolveSync("@tscircuit/capacity-autorouter",runtime)
 if(Bun.resolveSync("@tscircuit/capacity-autorouter",dirname(core))!==ar)throw Error("Core selected a different autorouter")
 const script=readFileSync(core,"utf8")
 const start=script.indexOf("const lowerBound = (box)")
 if(start<0)throw Error("Cannot verify bundled copper index")
 const bound=script.slice(start,script.indexOf("const visit",start))
 if(bound.includes("return Math.max(dx, dy) - queryRadius")!==(side==="head"))throw Error("Wrong bundled box bound")
 const digest=(file:string)=>createHash("sha256").update(readFileSync(file)).digest("hex")
 rows.push({side,coreHash:digest(core),arHash:digest(ar),coreInode:statSync(core).ino,arInode:statSync(ar).ino})
}
if(rows[0].arHash!==rows[1].arHash||rows[0].coreHash===rows[1].coreHash||rows[0].coreInode===rows[1].coreInode||rows[0].arInode===rows[1].arInode)throw Error("Control is not isolated")
console.log("ISOLATED_BOX_BOUND_RUNTIME:"+JSON.stringify(rows))
