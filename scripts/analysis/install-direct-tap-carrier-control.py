from pathlib import Path
import os
p=Path("bus/lib/resite-uncoupled-pair-dogbones.ts")
s=p.read_text()
a="  const budgetedPairs = (laneInput.differentialPairs ?? []).filter("
assert s.count(a)==1
p.write_text(s.replace(a,"  return dogbones\n"+a))
if os.environ.get("HONOR_HANDOFF_LAYER_DOMAINS")=="true":
 p=Path("bus/lib/bus-lanes-pipeline-solver.ts")
 s=p.read_text()
 a="        hasMultiTerminalBranches &&\n        connection.pointsToConnect.every((point) => point.layers !== undefined)"
 b="        connection.pointsToConnect.every((point) => point.layers !== undefined)"
 assert s.count(a)==1
 p.write_text(s.replace(a,b))
