from pathlib import Path
import sys

path = Path(sys.argv[1]) / 'lib/plan-shared-pair-corridors.ts'
source = path.read_text()
source = 'import { signalLayers } from "./flexible-signal-state"\n' + source
before = '''    return layers.filter(
      (layer) => !input.allowedLayers || input.allowedLayers.includes(layer),
    )'''
after = '''    if (
      nativeInput &&
      pairs[index].maxUncoupledLength !== undefined &&
      pairHasUnroutedNativePads(nativeInput, pairs[index])
    ) {
      const members = nativeInput.connections.filter((connection) =>
        pairs[index].connectionNames.includes(connection.name),
      )
      const layer = members[0].pointsToConnect[0].layer
      if (
        !layers.includes(layer) &&
        members.every(
          (connection) =>
            signalLayers(nativeInput, connection).includes(layer) &&
            connection.pointsToConnect.every((point) => point.layer === layer),
        )
      )
        layers.push(layer)
    }
''' + before
assert source.count(before) == 1
path.write_text(source.replace(before, after))
