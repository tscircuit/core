from pathlib import Path
import sys

path = Path(sys.argv[1]) / 'lib/plan-shared-pair-corridors.ts'
source = path.read_text()
source = 'import { signalLayers } from "./flexible-signal-state"\n' + source
before = '''      for (const layer of layers)
        yield* searchChoice({
          index,
          layer,
          variant,
          allowProvisionalPairTuning,
        })
'''
after = before + '''      if (!nativeInput || domains[index].length) continue
      const pair = pairs[index]
      if (
        pair.maxUncoupledLength === undefined ||
        !pairHasUnroutedNativePads(nativeInput, pair)
      )
        continue
      const members = nativeInput.connections.filter((connection) =>
        pair.connectionNames.includes(connection.name),
      )
      const layer = members[0].pointsToConnect[0].layer
      if (
        layers.includes(layer) ||
        !members.every(
          (connection) =>
            signalLayers(nativeInput, connection).includes(layer) &&
            connection.pointsToConnect.every((point) => point.layer === layer),
        )
      )
        continue
      yield* searchChoice({ index, layer, variant, allowProvisionalPairTuning })
'''
assert source.count(before) == 1
path.write_text(source.replace(before, after))
