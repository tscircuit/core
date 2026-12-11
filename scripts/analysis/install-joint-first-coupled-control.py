from pathlib import Path
p=Path("bus/lib/route-fresh-surface-buses.ts")
s=p.read_text()
old='      if (candidate?.phase === "timing") {\n        matchedTiming = candidate.state\n      }'
new='      if (candidate?.phase === "timing") {\n        matchedTiming = candidate.state\n        if (needsCoupledRouting && carrierCount(candidate.state) < native.connections.length) {\n          const joint = yield* negotiateSurfaceRoutes(native, candidate.state, {\n            frozenConnectionNames: new Set(candidate.state.native.connections.map(connection => connection.name)),\n          })\n          if (joint) {\n            const finished = yield* finishSurfaceTiming(joint, options, {preserveTiming:true})\n            if (finished) return {\n              input: finished.pending,\n              traces: [...finished.retained, ...finished.traces],\n              escapes: finished.escapes,\n            }\n          }\n        }\n      }'
assert s.count(old)==1
p.write_text(s.replace(old,new))
