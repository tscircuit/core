from pathlib import Path
import sys
root=Path(sys.argv[1]);mode=sys.argv[2]
p=root/'lib/route-surface-bridge.ts';s=p.read_text()
old="""    pads.length !== 2 ||
    pads[0].layer !== pads[1].layer ||
    ![physical[0], physical.at(-1)!].includes(pads[0].layer)"""
new="""    pads.length !== 2 ||
    !pads.every(pad => [physical[0], physical.at(-1)!].includes(pad.layer))"""
assert s.count(old)==1;s=s.replace(old,new)
old='  const permitted = effectiveCarrierLayers(input, connection)'
new=old+"""
  if(pads[0].layer !== pads[1].layer) {
    if(!permitted.includes(native)) return []
    return [pads[1].layer].filter(layer => permitted.includes(layer))
  }"""
assert s.count(old)==1;s=s.replace(old,new)
old='    pads[1].layer !== surface ||'
new='    (pads[1].layer !== surface && pads[1].layer !== bridge) ||'
assert s.count(old)==1;s=s.replace(old,new)
p.write_text(s)
p=root/'lib/bus-lanes-pipeline-solver.ts';s=p.read_text()
old='      canRouteOnPadLayers(this.routingInput) &&\n      (!independentGroups || this.canNegotiateGeneratedSites)'
new='      canRouteOnPadLayers(this.routingInput)'
assert s.count(old)==1;s=s.replace(old,new)
p.write_text(s)
if mode=='mixed_history':
 p=root/'lib/negotiate-surface-routes.ts';s=p.read_text()
 old="""  const useHistory =
    targets.length > 0 &&
    targets.every(
      (connection) =>
        connection.pointsToConnect[0].layer ===
        targets[0].pointsToConnect[0].layer,
    )"""
 assert s.count(old)==1;s=s.replace(old,'  const useHistory = targets.length > 0')
 p.write_text(s)
print('MIXED_PAD_FACES_CONTROL',mode)
