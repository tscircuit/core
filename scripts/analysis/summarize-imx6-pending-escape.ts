import { readFileSync } from "node:fs"
import { getPendingPads } from "../../../bus/lib/pending-via-sites.ts"
import { getPadEscape } from "../../../bus/lib/pad-escape.ts"
import { getCopperLayerNames } from "@tscircuit/fanout-solver"

export function summarizePendingEscape(pipeline: any, child: any): unknown {
  const before = JSON.parse(readFileSync('../capture/head/imx6/phase-1-start.srj.json', 'utf8'))
  const after = pipeline.originalSrj
  const pending = getPendingPads(before)
  return (child?.getNeverSuccessfullyRoutedRoutes?.() ?? []).map(({ routeId }) => {
    const connection = child.problem.routeMetadata[routeId].simpleRouteConnection
    const point = connection.pointsToConnect[1]
    const local = { ...connection, pointsToConnect: [point, point] }
    const target = getCopperLayerNames(after.layerCount).find(layer => layer !== point.layer)!
    const beforeEscape = getPadEscape({ input: before, connection: local, end: 0, viaTargetLayer: target })
    const afterEscape = getPadEscape({ input: after, connection: local, end: 0, viaTargetLayer: target })
    return {
      isRequestedBusTerminal: before.connections.some(connection => connection.pointsToConnect.some(terminal => terminal.pcb_port_id === point.pcb_port_id)),
      isPendingBeforeBus: pending.some(pad => pad.port === point.pcb_port_id),
      pendingCount: pending.length,
      goalOnLastPhysicalLayer: point.layer === getCopperLayerNames(after.layerCount).at(-1),
      beforeHasEscape: beforeEscape !== null,
      afterHasEscape: afterEscape !== null,
      beforeHasViaSite: beforeEscape === "via_site",
      afterHasViaSite: afterEscape === "via_site",
    }
  })
}
