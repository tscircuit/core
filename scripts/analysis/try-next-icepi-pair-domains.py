from pathlib import Path

p = Path('../bus/lib/negotiate-lanes.ts')
s = p.read_text()
s = 'import { runBoundedRouting } from "./run-bounded-routing"\nimport { NATIVE_PAIR_SEARCH_STEPS } from "./plan-native-pair-seed"\n' + s
a = s.index('        const generator = routeCoupledPair(input, unit.pair, fixedCopper, {')
b = s.index('        if (!step.value) {', a)
old = s[a:b]
replacement = '''        let selected: Trace[] | null = null
        for (const candidateLayer of available) {
          for (const member of unit.connections)
            for (const point of member.pointsToConnect) point.layer = candidateLayer
          const generator = runBoundedRouting(routeCoupledPair(input, unit.pair, fixedCopper, {
            copper: [],
            penalty: 0,
            variant: visit - 1,
            terminalLayers,
          }), NATIVE_PAIR_SEARCH_STEPS)
          let state = generator.next()
          try {
            while (!state.done) {
              yield routedLanes
              state = generator.next()
            }
          } finally {
            if (!state.done) generator.return(null)
          }
          console.log("PAIR_DOMAIN:" + JSON.stringify({pair: unit.pair.connectionNames, visit, candidateLayer, accepted: Boolean(state.value)}))
          if (!state.value) continue
          candidates.add(connection.name, state.value)
          selected ??= state.value
        }
        const step = {value: selected}
        if (selected) for (const member of unit.connections)
          for (const point of member.pointsToConnect) point.layer = (selected[0].route[0] as Wire).layer
'''
s = s[:a] + replacement + s[b:]
p.write_text(s)
