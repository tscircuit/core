from pathlib import Path

path = Path("bus/lib/escape-site-reservations.ts")
source = path.read_text()
marker = "  const reservations: Obstacle[] = []\n  for (const demand of demands) {"
assert source.count(marker) == 1
extra = """  const tapSites = new Map<string, { pad: Obstacle; distance: number }>()
  for (const demand of demands) {
    for (const pad of demand.tappedTerminalPads) {
      const laterPads = getNetPads(pad, escapeReservationContext).filter(
        (other) => !isRequestTerminalPad(other, escapeReservationContext) &&
          !other.layers.some((layer) => pad.layers.includes(layer)),
      )
      if (laterPads.length === 0) continue
      const net = getObstacleNetId(pad, escapeReservationContext.connMap)!
      const distance = Math.min(...laterPads.map((other) =>
        Math.hypot(other.center.x - pad.center.x, other.center.y - pad.center.y),
      ))
      const previous = tapSites.get(net)
      if (!previous || distance < previous.distance) {
        tapSites.set(net, { pad, distance })
      }
    }
  }
  const tappedPads = new Set([...tapSites.values()].map((value) => value.pad))
"""
source = source.replace(marker, extra + marker)
before = "const sitePads = demand.pendingPads.filter("
assert source.count(before) == 1
source = source.replace(before, "const sitePads = [...demand.pendingPads, ...demand.tappedTerminalPads.filter((pad) => tappedPads.has(pad))].filter(")
before = "pads: [...demand.terminalPads, ...sitePads],"
assert source.count(before) == 1
source = source.replace(before, "pads: [...new Set([...demand.terminalPads, ...sitePads])],")
path.write_text(source)
