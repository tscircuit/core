from pathlib import Path
p=Path("bus/lib/bus-lanes-pipeline-solver.ts")
s=p.read_text()
a="""    } else if (
      laneInput.differentialPairs?.some(
        (pair) => pair.maxUncoupledLength !== undefined,
      )
    ) {"""
b="""    } else if (
      this.attempt > 0 &&
      laneInput.differentialPairs?.some(
        (pair) => pair.maxUncoupledLength !== undefined,
      )
    ) {"""
assert s.count(a)==1
p.write_text(s.replace(a,b))
