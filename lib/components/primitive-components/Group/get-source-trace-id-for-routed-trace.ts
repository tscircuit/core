import type { CircuitJsonUtilObjects } from "@tscircuit/circuit-json-util"
import { distance, pointToSegmentDistance } from "@tscircuit/math-utils"
import type {
  PcbPlatedHole,
  PcbSmtPad,
  PcbTrace,
  SourcePort,
  SourceTrace,
} from "circuit-json"
import { ConnectivityMap } from "circuit-json-to-connectivity-map"
import type { SimplifiedPcbTrace } from "lib/utils/autorouting/SimpleRouteJson"
import { applyToPoint, rotateDEG } from "transformation-matrix"

type RoutedTrace = (PcbTrace | SimplifiedPcbTrace) & {
  source_trace_id?: string
}
type SourcePortId = SourcePort["source_port_id"]

type RoutePointWithPortIds = {
  route_type: string
  x?: number
  y?: number
  width?: number
  layer?: string
  start_pcb_port_id?: string
  end_pcb_port_id?: string
}

const POINT_EPSILON = 1e-6

function isPointOnWireSegment({
  point,
  segmentStart,
  segmentEnd,
}: {
  point: { x: number; y: number; layer?: string }
  segmentStart: { x: number; y: number; layer?: string }
  segmentEnd: { x: number; y: number; layer?: string }
}) {
  if (
    point.layer &&
    (segmentStart.layer !== point.layer || segmentEnd.layer !== point.layer)
  ) {
    return false
  }

  return (
    pointToSegmentDistance(point, segmentStart, segmentEnd) <= POINT_EPSILON
  )
}

/**
 * Tests a board-world point against a top-view SMT pad. All coordinates and
 * dimensions are millimetres in the right-handed PCB frame (+X right, +Y top).
 * `ccw_rotation` maps pad-local axes into that frame, so this inverse rotation
 * maps the translated point back into pad-local coordinates for containment.
 */
function isPointInSmtPad({
  point,
  pad,
  traceWidth = 0,
}: {
  point: { x: number; y: number }
  pad: PcbSmtPad
  traceWidth?: number
}) {
  if (pad.shape === "rect" || pad.shape === "rotated_rect") {
    const unrotatedPoint =
      pad.shape === "rotated_rect"
        ? applyToPoint(rotateDEG(-pad.ccw_rotation, pad.x, pad.y), point)
        : point
    return (
      Math.abs(unrotatedPoint.x - pad.x) <= pad.width / 2 + traceWidth / 2 &&
      Math.abs(unrotatedPoint.y - pad.y) <= pad.height / 2 + traceWidth / 2
    )
  }

  if (pad.shape === "circle") {
    return distance(point, pad) <= (pad as any).radius + traceWidth / 2
  }

  return false
}

function isPointInPlatedHole({
  point,
  hole,
  traceWidth = 0,
}: {
  point: { x: number; y: number }
  hole: PcbPlatedHole
  traceWidth?: number
}) {
  return (
    distance(point, hole) <=
    ((hole as any).outer_diameter ?? (hole as any).hole_diameter ?? 0) / 2 +
      traceWidth / 2
  )
}

function getEndpointSourcePortIdsFromGeometry(
  db: CircuitJsonUtilObjects,
  trace: RoutedTrace,
) {
  const sourcePortIds = new Set<SourcePortId>()
  const route = trace.route as RoutePointWithPortIds[]
  const endpoints = [route[0], route[route.length - 1]].filter(
    (point): point is RoutePointWithPortIds & { x: number; y: number } =>
      Boolean(point) &&
      point.route_type === "wire" &&
      point.x !== undefined &&
      point.y !== undefined,
  )

  for (const endpoint of endpoints) {
    const exactEndpointSourcePortIds = new Set<SourcePortId>()
    for (const pcbPort of db.pcb_port.list()) {
      if (!pcbPort.source_port_id) continue
      if (
        endpoint.layer &&
        pcbPort.layers &&
        !pcbPort.layers.includes(endpoint.layer as any)
      )
        continue
      if (distance(endpoint, pcbPort) <= 0.01) {
        exactEndpointSourcePortIds.add(pcbPort.source_port_id)
      }
    }
    if (exactEndpointSourcePortIds.size > 0) {
      for (const sourcePortId of exactEndpointSourcePortIds) {
        sourcePortIds.add(sourcePortId)
      }
      continue
    }

    for (const smtpad of db.pcb_smtpad.list()) {
      if (!smtpad.pcb_port_id) continue
      if (endpoint.layer && smtpad.layer !== endpoint.layer) continue
      if (
        !isPointInSmtPad({
          point: endpoint,
          pad: smtpad,
          traceWidth: endpoint.width,
        })
      )
        continue
      const sourcePortId = db.pcb_port.get(smtpad.pcb_port_id)?.source_port_id
      if (sourcePortId) sourcePortIds.add(sourcePortId)
    }

    for (const hole of db.pcb_plated_hole.list()) {
      if (!hole.pcb_port_id) continue
      if (
        !isPointInPlatedHole({
          point: endpoint,
          hole,
          traceWidth: endpoint.width,
        })
      )
        continue
      const sourcePortId = db.pcb_port.get(hole.pcb_port_id)?.source_port_id
      if (sourcePortId) sourcePortIds.add(sourcePortId)
    }
  }

  return [...sourcePortIds]
}

function getWireRouteEndpoints(trace: RoutedTrace) {
  const route = (trace.route as RoutePointWithPortIds[]).filter(
    (
      point,
    ): point is RoutePointWithPortIds & {
      route_type: "wire"
      x: number
      y: number
      layer?: string
    } =>
      point.route_type === "wire" &&
      point.x !== undefined &&
      point.y !== undefined,
  )

  return [route[0], route[route.length - 1]].filter(
    (point): point is NonNullable<(typeof route)[number]> => Boolean(point),
  )
}

function getSourceIdsFromConnectedPcbTraces(
  db: CircuitJsonUtilObjects,
  trace: RoutedTrace,
) {
  const sourceIds = new Set<string>()
  const endpoints = getWireRouteEndpoints(trace)
  if (endpoints.length === 0) return []

  for (const existingTrace of db.pcb_trace.list()) {
    if (!existingTrace.source_trace_id) continue
    if (existingTrace.pcb_trace_id === trace.pcb_trace_id) continue
    if (
      !db.source_trace.get(existingTrace.source_trace_id) &&
      !db.source_net.get(existingTrace.source_trace_id)
    ) {
      continue
    }

    const existingRoute = existingTrace.route.filter(
      (
        point,
      ): point is Extract<PcbTrace["route"][number], { route_type: "wire" }> =>
        point.route_type === "wire",
    )

    for (let i = 0; i < existingRoute.length - 1; i++) {
      const segmentStart = existingRoute[i]
      const segmentEnd = existingRoute[i + 1]
      if (!segmentStart || !segmentEnd) continue
      for (const endpoint of endpoints) {
        if (
          isPointOnWireSegment({
            point: endpoint,
            segmentStart,
            segmentEnd,
          })
        ) {
          sourceIds.add(existingTrace.source_trace_id)
        }
      }
    }
  }

  return [...sourceIds]
}

function getSourcePortIdsFromRoutedTrace(
  db: CircuitJsonUtilObjects,
  trace: RoutedTrace,
) {
  const sourcePortIds = new Set<SourcePortId>()

  for (const point of trace.route as RoutePointWithPortIds[]) {
    for (const pcbPortId of [point.start_pcb_port_id, point.end_pcb_port_id]) {
      if (!pcbPortId) continue
      const sourcePortId = db.pcb_port.get(pcbPortId)?.source_port_id
      if (sourcePortId) sourcePortIds.add(sourcePortId)
    }
  }

  if (sourcePortIds.size > 0) return [...sourcePortIds]

  return getEndpointSourcePortIdsFromGeometry(db, trace)
}

function buildSourceConnectivityMap(sourceTraces: SourceTrace[]) {
  const connMap = new ConnectivityMap({})

  connMap.addConnections(
    sourceTraces.map((trace) => [
      trace.source_trace_id,
      ...trace.connected_source_port_ids,
      ...trace.connected_source_net_ids,
    ]),
  )

  return connMap
}

function getMaxWireWidthFromTrace(trace: RoutedTrace): number | undefined {
  let maxWidth: number | undefined
  for (const point of trace.route as RoutePointWithPortIds[]) {
    if (point.route_type !== "wire" || typeof point.width !== "number") continue
    if (!Number.isFinite(point.width)) continue
    maxWidth =
      maxWidth === undefined ? point.width : Math.max(maxWidth, point.width)
  }
  return maxWidth
}

function getThicknessMismatchScore(
  sourceTrace: SourceTrace,
  routedWireWidth: number | undefined,
): number {
  if (routedWireWidth === undefined) return 0
  if (sourceTrace.min_trace_thickness !== undefined) {
    return Math.abs(sourceTrace.min_trace_thickness - routedWireWidth) <= 1e-3
      ? 0
      : 2
  }
  return 1
}

export function getSourceTraceIdForRoutedTrace({
  db,
  trace,
  subcircuit_id,
}: {
  db: CircuitJsonUtilObjects
  trace: RoutedTrace
  subcircuit_id?: string | null
}) {
  if (trace.source_trace_id && db.source_trace.get(trace.source_trace_id)) {
    return trace.source_trace_id
  }

  const routedSourceNet = trace.source_trace_id
    ? db.source_net.get(trace.source_trace_id)
    : undefined
  const sourceTraces = db.source_trace.list()
  const connMap = buildSourceConnectivityMap(sourceTraces)
  const routedSourceNetConnectivityId = routedSourceNet
    ? connMap.getNetConnectedToId(routedSourceNet.source_net_id)
    : undefined
  const routedNetSourceTraces = routedSourceNetConnectivityId
    ? sourceTraces.filter(
        (sourceTrace) =>
          connMap.getNetConnectedToId(sourceTrace.source_trace_id) ===
          routedSourceNetConnectivityId,
      )
    : []
  const soleRoutedNetSourceTrace =
    routedNetSourceTraces.length === 1 ? routedNetSourceTraces[0] : undefined
  const sourcePortIds = getSourcePortIdsFromRoutedTrace(db, trace)
  if (sourcePortIds.length === 0) {
    return (
      soleRoutedNetSourceTrace?.source_trace_id ??
      routedSourceNet?.source_net_id ??
      getSourceIdsFromConnectedPcbTraces(db, trace)[0]
    )
  }

  const endpointNetIds = sourcePortIds
    .map((sourcePortId) => connMap.getNetConnectedToId(sourcePortId))
    .filter((netId): netId is string => Boolean(netId))

  const exactSourceTrace =
    sourcePortIds.length >= 2
      ? sourceTraces.find((sourceTrace) =>
          sourcePortIds.every((sourcePortId) =>
            sourceTrace.connected_source_port_ids.includes(sourcePortId),
          ),
        )
      : undefined
  if (exactSourceTrace) return exactSourceTrace.source_trace_id

  // A sole source trace also owns split pieces without both terminals.
  if (soleRoutedNetSourceTrace) return soleRoutedNetSourceTrace.source_trace_id
  // Shared branches must not inherit one of several local traces' constraints.
  if (routedSourceNet) return routedSourceNet.source_net_id

  const sourceTracesInEndpointNets = sourceTraces.filter((sourceTrace) => {
    const sourceTraceNetId = connMap.getNetConnectedToId(
      sourceTrace.source_trace_id,
    )
    return endpointNetIds.some((netId) => netId === sourceTraceNetId)
  })

  const connectedToEndpoint = sourceTracesInEndpointNets.filter((sourceTrace) =>
    sourceTrace.connected_source_port_ids.some((sourcePortId) =>
      sourcePortIds.includes(sourcePortId),
    ),
  )

  const routedWireWidth = getMaxWireWidthFromTrace(trace)
  const portDegree = (portId: SourcePortId) =>
    sourceTracesInEndpointNets.filter((st) =>
      st.connected_source_port_ids.includes(portId),
    ).length

  const fullyContainedEndpointTraces = connectedToEndpoint.filter(
    (sourceTrace) =>
      sourceTrace.connected_source_port_ids.length > 0 &&
      sourceTrace.connected_source_port_ids.every((sourcePortId) =>
        sourcePortIds.includes(sourcePortId),
      ),
  )

  const prioritizedEndpointTraces =
    fullyContainedEndpointTraces.length > 0
      ? [...fullyContainedEndpointTraces].sort((a, b) => {
          const thicknessDiff =
            getThicknessMismatchScore(a, routedWireWidth) -
            getThicknessMismatchScore(b, routedWireWidth)
          if (thicknessDiff !== 0) return thicknessDiff
          const minDegreeA = Math.min(
            ...a.connected_source_port_ids.map(portDegree),
          )
          const minDegreeB = Math.min(
            ...b.connected_source_port_ids.map(portDegree),
          )
          return minDegreeA - minDegreeB
        })
      : [...connectedToEndpoint].sort(
          (a, b) =>
            getThicknessMismatchScore(a, routedWireWidth) -
            getThicknessMismatchScore(b, routedWireWidth),
        )

  const candidates =
    prioritizedEndpointTraces.length > 0
      ? prioritizedEndpointTraces
      : [...sourceTracesInEndpointNets].sort(
          (a, b) =>
            getThicknessMismatchScore(a, routedWireWidth) -
            getThicknessMismatchScore(b, routedWireWidth),
        )
  if (candidates.length === 0) return undefined

  // A branch that reaches one end of a multi-port trace is not that trace's
  // route. A source trace with all of its ports on this piece (a pin-to-net
  // tap, or a trunk whose both ends it reaches) owns the piece, so a tap does
  // not inherit the trunk's length constraints.
  const candidatesWithAllPortsOnPiece = candidates.filter(
    (sourceTrace) =>
      sourceTrace.connected_source_port_ids.length > 0 &&
      sourceTrace.connected_source_port_ids.every((sourcePortId) =>
        sourcePortIds.includes(sourcePortId),
      ),
  )
  let owners = candidates
  if (candidatesWithAllPortsOnPiece.length > 0)
    owners = candidatesWithAllPortsOnPiece

  return (
    owners.find((sourceTrace) => sourceTrace.subcircuit_id === subcircuit_id) ??
    owners[0]
  )?.source_trace_id
}
