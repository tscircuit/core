import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const [runtime,id,output]=process.argv.slice(2)
const {RootCircuit}=await import(resolve(runtime,'index.ts'))
const {default:Circuit}=await import(resolve(runtime,`node_modules/@tscircuit/core-ddr-benchmark/user-circuits/${id}.tsx`))
const {getBusLanesInputFromSrj}=await import(resolve(runtime,'adapter/get-bus-lanes-input-from-srj.ts'))
const circuit=new RootCircuit()
circuit.on('solver:started',event=>{
 if(event.solverName!=='BusLanesPipelineSolver')return
 const [input,options]=event.solverConstructorArgs
 writeFileSync(output,JSON.stringify({input:getBusLanesInputFromSrj(input),options}))
 console.log('CAPTURED_NATIVE_PHASE:'+JSON.stringify({id,connections:input.connections.length,obstacles:input.obstacles.length}))
 process.exit(0)
})
circuit.add(<Circuit />)
await circuit.renderUntilSettled()
throw Error('No Bus phase intercepted')
