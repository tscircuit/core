from pathlib import Path
path = Path("core/lib/utils/autorouting/BusLanesAutorouter.ts")
source = path.read_text()
source = 'import { writeFileSync } from "node:fs"\n' + source
source = source.replace('    this.solver = new BusLanesPipelineSolver(', '    this.solver = new BusLanesPipelineSolver(')
source = source.replace('    const tick = () => {', '    let previousPhase = ""\n    const capture = () => {\n      if (previousPhase === this.solver.phase) return\n      previousPhase = this.solver.phase\n      const directory = process.env.DDR_PIPELINE_CAPTURE\n      if (!directory) throw Error("Missing diagnostic directory")\n      writeFileSync(`${directory}/${Date.now()}-${this.solver.phase}.json`, JSON.stringify({\n        phase: this.solver.phase, iterations: this.solver.iterations,\n        solved: this.solver.solved, failed: this.solver.failed,\n        error: this.solver.error, input: this.solver.input, traces: this.solver.traces,\n      }))\n    }\n    const tick = () => {')
source = source.replace('          this.solver.step()', '          { this.solver.step(); capture() }')
path.write_text(source)
