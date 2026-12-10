from pathlib import Path
import sys
p=Path('bus/lib/escape-site-reservations.ts')
s=p.read_text()
assert s.count('export function getEscapeSiteReservations(')==1
s='import { expandedSignalSites } from "./expanded-signal-sites"\n'+s.replace('export function getEscapeSiteReservations(', 'function getPrimaryEscapeSiteReservations(')
addon=Path('analysis/scripts/analysis/pending-terminal-sites-control.ts').read_text()
if sys.argv[1].startswith('opposite-side'):
    addon=addon.replace('  const layers = getCopperLayerNames(input.layerCount)','  const layers = getCopperLayerNames(input.layerCount)\n  const assignedPads = input.obstacles.filter(pad => ports.has(pad.circuitJsonMetadata?.pcb_port_id))')
    addon=addon.replace('&& pad.connectedTo.some(id => ports.has(id)))','&& pad.connectedTo.some(id => ports.has(id)) && !assignedPads.some(assigned => assigned.layers.some(layer => pad.layers.includes(layer)) && assigned.connectedTo.some(id => pad.connectedTo.includes(id))))')
p.write_text(s+addon)
