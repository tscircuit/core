import type {
  AnyCircuitElement,
  PcbBreakoutPoint,
  PcbCopperPour,
  PcbVia,
  SourceNet,
  SourcePort,
  SourceTrace,
} from "circuit-json"
import type { ConnectivityMap } from "circuit-json-to-connectivity-map"
import type {
  Obstacle,
  SimpleRouteConnection,
  SimpleRouteJson,
  SimplifiedPcbTrace,
} from "./SimpleRouteJson"

type SourceNetId = SourceNet["source_net_id"]
type SourcePortId = SourcePort["source_port_id"]
type SourceTraceId = SourceTrace["source_trace_id"]
type PcbBreakoutPointId = PcbBreakoutPoint["pcb_breakout_point_id"]
type PcbCopperPourId = PcbCopperPour["pcb_copper_pour_id"]
type PcbViaId = PcbVia["pcb_via_id"]
type ConnectivityMapNetId = NonNullable<
  ReturnType<ConnectivityMap["getNetConnectedToId"]>
>
type BreakoutSourceRefId = SourceNetId | SourcePortId | SourceTraceId
type NetClearanceCandidateId =
  | SourceNetId
  | SourcePortId
  | SourceTraceId
  | PcbBreakoutPointId
  | PcbCopperPourId
  | PcbViaId
  | Obstacle["connectedTo"][number]

export type NetTraceClearanceLookup = {
  connMap: Pick<ConnectivityMap, "getNetConnectedToId">
  clearanceBySourceNetId: Map<SourceNetId, number>
  maxClearanceByConnectivityNetId: Map<ConnectivityMapNetId, number>
  sourceRefIdsByBreakoutPointId: Map<PcbBreakoutPointId, BreakoutSourceRefId[]>
  sourceNetIdByCopperPourId: Map<PcbCopperPourId, SourceNetId>
  sourceNetIdByViaId: Map<PcbViaId, SourceNetId>
}

/**
 * Refine `source_net.min_trace_clearance` once at the circuit-json input
 * boundary; non-finite or negative values are ignored per RFC circuit-json#1019.
 */
const parseSourceNetMinTraceClearance = (
  value: SourceNet["min_trace_clearance"],
): number | undefined =>
  value !== undefined && Number.isFinite(value) && value >= 0
    ? value
    : undefined

export const hasDeclaredNetTraceClearance = (
  elements: readonly AnyCircuitElement[],
): boolean =>
  elements.some(
    (element) =>
      element.type === "source_net" &&
      parseSourceNetMinTraceClearance(element.min_trace_clearance) !==
        undefined,
  )

const mergeMaxClearance = (
  current: number | undefined,
  next: number | undefined,
): number | undefined => {
  if (next === undefined) return current
  if (current === undefined) return next
  return Math.max(current, next)
}

/**
 * Builds an electrical-net lookup of `source_net.min_trace_clearance` values
 * in mm. When multiple `source_net` records share an electrical net, the
 * largest declared finite nonnegative value wins.
 */
export const buildNetTraceClearanceLookup = ({
  elements,
  connMap,
}: {
  elements: readonly AnyCircuitElement[]
  connMap: Pick<ConnectivityMap, "getNetConnectedToId">
}): NetTraceClearanceLookup => {
  const clearanceBySourceNetId = new Map<SourceNetId, number>()
  const maxClearanceByConnectivityNetId = new Map<
    ConnectivityMapNetId,
    number
  >()
  const sourceRefIdsByBreakoutPointId = new Map<
    PcbBreakoutPointId,
    BreakoutSourceRefId[]
  >()
  const sourceNetIdByCopperPourId = new Map<PcbCopperPourId, SourceNetId>()
  const sourceNetIdByViaId = new Map<PcbViaId, SourceNetId>()

  for (const element of elements) {
    if (element.type === "source_net") {
      const clearance = parseSourceNetMinTraceClearance(
        element.min_trace_clearance,
      )
      if (clearance === undefined) continue

      const existingDirect = clearanceBySourceNetId.get(element.source_net_id)
      clearanceBySourceNetId.set(
        element.source_net_id,
        mergeMaxClearance(existingDirect, clearance)!,
      )

      const connectivityNetId = connMap.getNetConnectedToId(
        element.source_net_id,
      )
      if (connectivityNetId) {
        const existingNetClearance =
          maxClearanceByConnectivityNetId.get(connectivityNetId)
        maxClearanceByConnectivityNetId.set(
          connectivityNetId,
          mergeMaxClearance(existingNetClearance, clearance)!,
        )
      }
      continue
    }

    if (element.type === "pcb_breakout_point") {
      const sourceRefIds: BreakoutSourceRefId[] = []
      if (element.source_net_id) sourceRefIds.push(element.source_net_id)
      if (element.source_port_id) sourceRefIds.push(element.source_port_id)
      if (element.source_trace_id) sourceRefIds.push(element.source_trace_id)
      if (sourceRefIds.length > 0) {
        sourceRefIdsByBreakoutPointId.set(
          element.pcb_breakout_point_id,
          sourceRefIds,
        )
      }
      continue
    }

    if (element.type === "pcb_copper_pour" && element.source_net_id) {
      sourceNetIdByCopperPourId.set(
        element.pcb_copper_pour_id,
        element.source_net_id,
      )
      continue
    }

    if (element.type === "pcb_via" && element.source_net_id) {
      sourceNetIdByViaId.set(element.pcb_via_id, element.source_net_id)
    }
  }

  return {
    connMap,
    clearanceBySourceNetId,
    maxClearanceByConnectivityNetId,
    sourceRefIdsByBreakoutPointId,
    sourceNetIdByCopperPourId,
    sourceNetIdByViaId,
  }
}

const resolveClearanceForSingleId = (
  lookup: NetTraceClearanceLookup,
  candidateId: NetClearanceCandidateId,
): number | undefined => {
  let resolved = lookup.clearanceBySourceNetId.get(candidateId as SourceNetId)

  const connectivityNetId = lookup.connMap.getNetConnectedToId(candidateId)
  if (connectivityNetId) {
    resolved = mergeMaxClearance(
      resolved,
      lookup.maxClearanceByConnectivityNetId.get(connectivityNetId),
    )
  }

  const pourSourceNetId = lookup.sourceNetIdByCopperPourId.get(
    candidateId as PcbCopperPourId,
  )
  if (pourSourceNetId) {
    resolved = mergeMaxClearance(
      resolved,
      lookup.clearanceBySourceNetId.get(pourSourceNetId),
    )
    const pourNetId = lookup.connMap.getNetConnectedToId(pourSourceNetId)
    if (pourNetId) {
      resolved = mergeMaxClearance(
        resolved,
        lookup.maxClearanceByConnectivityNetId.get(pourNetId),
      )
    }
  }

  const viaSourceNetId = lookup.sourceNetIdByViaId.get(candidateId as PcbViaId)
  if (viaSourceNetId) {
    resolved = mergeMaxClearance(
      resolved,
      lookup.clearanceBySourceNetId.get(viaSourceNetId),
    )
    const viaNetId = lookup.connMap.getNetConnectedToId(viaSourceNetId)
    if (viaNetId) {
      resolved = mergeMaxClearance(
        resolved,
        lookup.maxClearanceByConnectivityNetId.get(viaNetId),
      )
    }
  }

  const breakoutSourceRefs = lookup.sourceRefIdsByBreakoutPointId.get(
    candidateId as PcbBreakoutPointId,
  )
  if (breakoutSourceRefs) {
    for (const refId of breakoutSourceRefs) {
      resolved = mergeMaxClearance(
        resolved,
        lookup.clearanceBySourceNetId.get(refId as SourceNetId),
      )
      const refNetId = lookup.connMap.getNetConnectedToId(refId)
      if (refNetId) {
        resolved = mergeMaxClearance(
          resolved,
          lookup.maxClearanceByConnectivityNetId.get(refNetId),
        )
      }
    }
  }

  return resolved
}

export const resolveNetTraceClearanceForIds = (
  lookup: NetTraceClearanceLookup,
  candidateIds: readonly (NetClearanceCandidateId | undefined)[],
): number | undefined => {
  if (lookup.clearanceBySourceNetId.size === 0) return undefined

  let resolved: number | undefined
  for (const candidateId of candidateIds) {
    if (!candidateId) continue
    resolved = mergeMaxClearance(
      resolved,
      resolveClearanceForSingleId(lookup, candidateId),
    )
  }
  return resolved
}

const getConnectionCandidateIds = (
  connection: SimpleRouteConnection,
): Array<NetClearanceCandidateId | undefined> => [
  connection.name,
  connection.source_trace_id,
  connection.netConnectionName,
  connection.rootConnectionName,
  ...(connection.mergedConnectionNames ?? []),
  ...connection.pointsToConnect.flatMap((point) => [
    point.pcb_port_id,
    point.pointId,
  ]),
]

const getObstacleCandidateIds = (
  obstacle: Obstacle,
): Array<NetClearanceCandidateId | undefined> => {
  if (obstacle.isNonPlatedHole) return []
  return [
    ...obstacle.connectedTo,
    obstacle.circuitJsonMetadata?.pcb_smtpad_id,
    obstacle.circuitJsonMetadata?.pcb_plated_hole_id,
    obstacle.circuitJsonMetadata?.pcb_port_id,
    obstacle.circuitJsonMetadata?.pcb_via_id,
  ]
}

const getTraceCandidateIds = (
  trace: SimplifiedPcbTrace,
): Array<NetClearanceCandidateId | undefined> => [
  trace.pcb_trace_id,
  trace.source_trace_id,
  trace.connection_name,
  ...(trace.connectsTo ?? []),
]

/**
 * Attaches resolved per-net `minTraceClearance` (mm) to SRJ connections,
 * connected obstacles (including nets with no pending route connections), and
 * preserved/fixed traces. Leaves the field omitted when no connected
 * `source_net` declares `min_trace_clearance`.
 */
export const applyNetTraceClearancesToSrj = ({
  simpleRouteJson,
  elements,
  connMap,
}: {
  simpleRouteJson: SimpleRouteJson
  elements: readonly AnyCircuitElement[]
  connMap: Pick<ConnectivityMap, "getNetConnectedToId">
}): SimpleRouteJson => {
  const lookup = buildNetTraceClearanceLookup({ elements, connMap })
  if (lookup.clearanceBySourceNetId.size === 0) return simpleRouteJson

  const connections = simpleRouteJson.connections.map((connection) => {
    const resolved = mergeMaxClearance(
      connection.minTraceClearance,
      resolveNetTraceClearanceForIds(
        lookup,
        getConnectionCandidateIds(connection),
      ),
    )
    if (resolved === undefined) return connection
    return { ...connection, minTraceClearance: resolved }
  })

  const obstacles = simpleRouteJson.obstacles.map((obstacle) => {
    const resolved = mergeMaxClearance(
      obstacle.minTraceClearance,
      resolveNetTraceClearanceForIds(lookup, getObstacleCandidateIds(obstacle)),
    )
    if (resolved === undefined) return obstacle
    return { ...obstacle, minTraceClearance: resolved }
  })

  const traces = simpleRouteJson.traces?.map((trace) => {
    const resolved = mergeMaxClearance(
      trace.minTraceClearance,
      resolveNetTraceClearanceForIds(lookup, getTraceCandidateIds(trace)),
    )
    if (resolved === undefined) return trace
    return { ...trace, minTraceClearance: resolved }
  })

  return {
    ...simpleRouteJson,
    connections,
    obstacles,
    ...(traces !== undefined ? { traces } : {}),
  }
}
