import json
from pathlib import Path

path = Path("bus/lib/escape-site-reservations.ts")
source = path.read_text()
marker = "    // A via land is round;"
assert source.count(marker) == 1
path.write_text(source.replace(marker, "    representsFutureVia: true,\n" + marker))

path = Path("bus/lib/types.ts")
source = path.read_text()
path.write_text(source.replace("export interface Obstacle {", "export interface Obstacle {\n  representsFutureVia?: boolean"))

path = Path("fanout/lib/types.ts")
source = path.read_text()
marker = 'declare module "@tscircuit/capacity-autorouter" {'
assert source.count(marker) == 1
path.write_text(source.replace(marker, marker + "\n  interface Obstacle { representsFutureVia?: boolean }"))

path = Path("fanout/lib/match-component-dogbone-via-sites.ts")
source = path.read_text()
marker = "obstacles: viaObstacles,"
assert source.count(marker) == 1
source = source.replace(marker, """obstacles: viaObstacles.filter(obstacle => !(
          obstacle.representsFutureVia &&
          obstacle.connectedTo.some(id => preparedConnection.sourceObstacle.connectedTo.includes(id)) &&
          viaLayers && obstacle.layers.length === viaLayers.length &&
          viaLayers.every(layer => obstacle.layers.includes(layer)) &&
          Math.abs(obstacle.width - rules.viaDiameter) < EPSILON &&
          Math.abs(obstacle.height - rules.viaDiameter) < EPSILON &&
          distance(point, obstacle.center) < EPSILON
        )),""")
marker = "obstacles: sourceObstacles,"
assert source.count(marker) == 1
source = source.replace(marker, "obstacles: sourceObstacles.filter(obstacle => !obstacle.representsFutureVia || !obstacle.connectedTo.some(id => preparedConnection.sourceObstacle.connectedTo.includes(id))),")
path.write_text(source)

path = Path("fanout/lib/route-local-signal-dogbones.ts")
source = path.read_text()
marker = "      choices.sort(\n        (a, b) =>\n          getLocalViaSitePreference({"
assert source.count(marker) == 1
source = source.replace(marker, """      const reservedSites = input.obstacles.filter(obstacle => obstacle.representsFutureVia && obstacle.connectedTo.some(id => connection.sourceObstacle.connectedTo.includes(id)))
      choices.sort(
        (a, b) =>
          Number(!reservedSites.some(site => distance(site.center, a.point) < 1e-8)) - Number(!reservedSites.some(site => distance(site.center, b.point) < 1e-8)) ||
          getLocalViaSitePreference({""")
path.write_text(source)

path = Path("bus/package.json")
package = json.loads(path.read_text())
package["devDependencies"]["@tscircuit/fanout-solver"] = "file:../fanout"
path.write_text(json.dumps(package, indent=2) + "\n")
