import type { CircuitJsonUtilObjects } from "@tscircuit/circuit-json-util"
import type { PcbTrace } from "circuit-json"
import { getRoutePointPosition } from "lib/utils/pcb-trace-route-point-utils"
import { reversePcbTraceRoute } from "lib/utils/reverse-pcb-trace-route"

export const ensureRouteStartsAtSourceTraceStart = ({
  db,
  route,
  routeThicknessMode,
  sourceTraceId,
}: {
  db: CircuitJsonUtilObjects
  route: PcbTrace["route"]
  routeThicknessMode?: PcbTrace["route_thickness_mode"]
  sourceTraceId?: string
}) => {
  if (!sourceTraceId || route.length < 2) return route

  const sourceTrace = db.source_trace.get(sourceTraceId)
  const firstSourcePortId = sourceTrace?.connected_source_port_ids[0]
  if (!firstSourcePortId) return route

  const firstPcbPort = db.pcb_port
    .list()
    .find((port) => port.source_port_id === firstSourcePortId)
  if (!firstPcbPort) return route

  const first = getRoutePointPosition(route[0])
  const last = getRoutePointPosition(route[route.length - 1])
  return Math.hypot(last.x - firstPcbPort.x, last.y - firstPcbPort.y) <
    Math.hypot(first.x - firstPcbPort.x, first.y - firstPcbPort.y)
    ? reversePcbTraceRoute(route, routeThicknessMode)
    : route
}
