from pathlib import Path
p=Path('autorouter/lib/solvers/PortPointPathingSolver/tinyhypergraph/TinyHypergraphPortPointPathingSolver.ts')
s=p.read_text()
marker='    this.rootConnectionNameByConnectionId = new Map('
assert s.count(marker)==1
extra='    const needsLayerChange = (connection: (typeof connections)[number]): boolean => {\n      const [start, end] = connection.simpleRouteConnection.pointsToConnect\n      if (!start || !end) throw Error("Expected a point pair")\n      return !getConnectionPointLayers(start).some(layer => getConnectionPointLayers(end).includes(layer))\n    }\n    connections.sort((left,right) => Number(needsLayerChange(right)) - Number(needsLayerChange(left)))\n'
p.write_text(s.replace(marker,extra+marker))
