from pathlib import Path
p=Path("bus/lib/negotiate-signal-sites.ts")
s=p.read_text()
old='          if (!stopWithOneRemaining) addCandidate(candidate)\n          if (!best || score < best.score) best = candidate'
new='          if (\n            !hits.length &&\n            others.length === base.connections.length - 1 &&\n            stable.length + others.length === native.connections.length - 1\n          ) {\n            routed.set(connection.name, candidate)\n            return finish()\n          }\n          if (!stopWithOneRemaining) addCandidate(candidate)\n          if (!best || score < best.score) best = candidate'
assert s.count(old)==1
p.write_text(s.replace(old,new))
