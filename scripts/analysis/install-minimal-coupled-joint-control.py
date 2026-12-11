from pathlib import Path
import os
p=Path(os.environ.get("BUS_CHECKOUT","bus"))/"lib/route-fresh-surface-buses.ts"
s=p.read_text()
edits=[('  const needsBusMatching = native.buses?.some(\n', '  const hasUncoupledLengthLimit = native.differentialPairs?.some(\n    (pair) => pair.maxUncoupledLength !== undefined,\n  )\n  const needsBusMatching = native.buses?.some(\n'), ('          }\n      }\n      if (candidate?.controlOrdersComplete) {\n        if (matchedTiming) {\n          const timing = yield* prepareSurfaceTimingBanks(\n            native,\n', '          }\n      }\n      // Coordinate bounded coupling before controls consume the pair approaches.\n      if (\n        candidate &&\n        (candidate.controlOrdersComplete ||\n          (candidate.phase === "timing" && hasUncoupledLengthLimit))\n      ) {\n        if (matchedTiming && candidate.controlOrdersComplete) {\n          const timing = yield* prepareSurfaceTimingBanks(\n            native,\n'), ('  )\n  for (const pair of native.differentialPairs ?? [])\n    if (pair.connectionNames.some((name) => timingNames.has(name)))\n      for (const name of pair.connectionNames) timingNames.add(name)\n  const timing = scopeInput(native, timingNames)\n', '  )\n  for (const pair of native.differentialPairs ?? [])\n    if (\n      pair.maxUncoupledLength !== undefined ||\n      pair.connectionNames.some((name) => timingNames.has(name))\n    )\n      for (const name of pair.connectionNames) timingNames.add(name)\n  const timing = scopeInput(native, timingNames)\n')]
for old,new in edits:
    assert s.count(old)==1
    s=s.replace(old,new)
p.write_text(s)
