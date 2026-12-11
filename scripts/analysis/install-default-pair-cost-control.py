from pathlib import Path
path=Path("bus/lib/bus-lanes-pipeline-solver.ts")
source=path.read_text()
old="""        return (
          (group.size > 2"""
new='        if (group.size === 2 && preferred.length === 0) return via + crossingCost(a) - crossingCost(b) || retryOrder.get(a)! - retryOrder.get(b)!\n'+old
assert source.count(old)==1
path.write_text(source.replace(old,new))
