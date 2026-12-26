import type {
  Obstacle,
  SimpleRouteConnection,
  SimpleRouteJson,
  SimplifiedPcbTrace,
  SrjConnectionName,
} from "./SimpleRouteJson"

type PcbTraceId = SimplifiedPcbTrace["pcb_trace_id"]
type SrjConnectionRefId = SrjConnectionName | Obstacle["connectedTo"][number]

const getValidMinTraceClearance = (value: unknown): number | undefined =>
  typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : undefined

const mergeMaxClearance = (
  current: number | undefined,
  next: number | undefined,
): number | undefined => {
  if (next === undefined) return current
  if (current === undefined) return next
  return Math.max(current, next)
}

const buildClearanceByRefId = (
  input: SimpleRouteJson,
  referenceConnections?: readonly SimpleRouteConnection[],
): Map<SrjConnectionRefId, number> => {
  const clearanceByRefId = new Map<SrjConnectionRefId, number>()

  const recordRefId = (
    refId: SrjConnectionRefId | undefined,
    clearance: number,
  ) => {
    if (!refId) return
    clearanceByRefId.set(
      refId,
      mergeMaxClearance(clearanceByRefId.get(refId), clearance)!,
    )
  }

  for (const connection of [
    ...input.connections,
    ...(referenceConnections ?? []),
  ]) {
    const clearance = getValidMinTraceClearance(connection.minTraceClearance)
    if (clearance === undefined) continue
    recordRefId(connection.name, clearance)
    recordRefId(connection.source_trace_id, clearance)
    recordRefId(connection.netConnectionName, clearance)
    recordRefId(connection.rootConnectionName, clearance)
    for (const mergedName of connection.mergedConnectionNames ?? []) {
      recordRefId(mergedName, clearance)
    }
    for (const point of connection.pointsToConnect) {
      recordRefId(point.pcb_port_id, clearance)
      recordRefId(point.pointId, clearance)
    }
  }

  for (const obstacle of input.obstacles) {
    const clearance = getValidMinTraceClearance(obstacle.minTraceClearance)
    if (clearance === undefined) continue
    for (const connectedId of obstacle.connectedTo) {
      recordRefId(connectedId, clearance)
    }
    recordRefId(obstacle.circuitJsonMetadata?.pcb_smtpad_id, clearance)
    recordRefId(obstacle.circuitJsonMetadata?.pcb_plated_hole_id, clearance)
    recordRefId(obstacle.circuitJsonMetadata?.pcb_port_id, clearance)
    recordRefId(obstacle.circuitJsonMetadata?.pcb_via_id, clearance)
  }

  return clearanceByRefId
}

/**
 * Keep manual and saved copper as fixed traces for subsequent solvers.
 * Route points remain in board-world mm (+X right, +Y up, +Z above,
 * right-handed); no coordinates or layer spans are transformed.
 */
export function withFixedTraces(
  input: SimpleRouteJson,
  fixedTraceIds: ReadonlySet<PcbTraceId>,
  referenceConnections?: readonly SimpleRouteConnection[],
): SimpleRouteJson {
  if (fixedTraceIds.size === 0) return input
  if (!input.traces?.some((trace) => fixedTraceIds.has(trace.pcb_trace_id))) {
    return input
  }

  const clearanceByRefId = buildClearanceByRefId(input, referenceConnections)

  return {
    ...input,
    traces: input.traces.map((trace) => {
      if (!fixedTraceIds.has(trace.pcb_trace_id)) return trace
      let resolvedClearance = getValidMinTraceClearance(trace.minTraceClearance)
      if (clearanceByRefId.size > 0) {
        const candidateIds: Array<SrjConnectionRefId | undefined> = [
          trace.pcb_trace_id,
          trace.source_trace_id,
          trace.connection_name,
          ...(trace.connectsTo ?? []),
        ]
        for (const candidateId of candidateIds) {
          if (!candidateId) continue
          resolvedClearance = mergeMaxClearance(
            resolvedClearance,
            clearanceByRefId.get(candidateId),
          )
        }
      }
      return {
        ...trace,
        isFixed: true,
        ...(resolvedClearance !== undefined
          ? { minTraceClearance: resolvedClearance }
          : {}),
      }
    }),
  }
}
