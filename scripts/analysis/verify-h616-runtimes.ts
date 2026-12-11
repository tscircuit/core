import {readFileSync,statSync} from 'node:fs'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
for (const name of ['@tscircuit/core','@tscircuit/capacity-autorouter','@tscircuit/bus-lanes-solver']) {
  const files=['base','head'].map(side=>Bun.resolveSync(name,resolve(`.runtime/${side}`)))
  const stats=files.map(file=>statSync(file))
  if(stats[0].ino===stats[1].ino&&stats[0].dev===stats[1].dev) throw Error('Shared writable runtime')
  console.log('ISOLATED_BUNDLES:'+JSON.stringify({name,files:files.map(file=>({file,sha256:createHash('sha256').update(readFileSync(file)).digest('hex')}))}))
}
