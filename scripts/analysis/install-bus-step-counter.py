from pathlib import Path
p=Path("core/lib/private-bus-observer.ts")
p.write_text(p.read_text()+'''
const step = BusLanesPipelineSolver.prototype.step
const counters = new WeakMap<BusLanesPipelineSolver, { phase: string; count: number }>()
BusLanesPipelineSolver.prototype.step = function () {
  const result = Reflect.apply(step, this, [])
  const record = counters.get(this) ?? { phase: "", count: 0 }
  record.count++
  if (record.phase !== this.phase || record.count % 20000 === 0) {
    record.phase = this.phase
    console.log("BUS_SEARCH_COUNTER:"+JSON.stringify({connections:this.input.connections.length,preloaded:this.input.traces?.length??0,phase:this.phase,iterations:this.iterations}))
  }
  counters.set(this, record)
  return result
}
''')
