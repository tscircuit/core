import { ConnectivityMap } from "circuit-json-to-connectivity-map"
import type { Obstacle, SimpleRouteJson } from "./SimpleRouteJson"

/** A net of the connectivity map built from one Simple Route JSON. */
export type SrjNetId = string

/** The ids that a routing problem uses for its copper and connections. */
type SrjConnectivityId = Obstacle["connectedTo"][number]

function isSrjConnectivityId(
  id: SrjConnectivityId | undefined,
): id is SrjConnectivityId {
  return Boolean(id)
}

/**
 * Which copper of a Simple Route JSON belongs to one net. Core lists every id
 * of a pad's net in the pad's `connectedTo`, so one obstacle joins its whole
 * net. A connection joins its name, the nets it belongs to and its terminals;
 * a routed trace joins its id, its connection and the points it connects.
 */
export function getSrjConnectivityMap(
  simpleRouteJson: Pick<
    SimpleRouteJson,
    "obstacles" | "connections" | "traces"
  >,
): ConnectivityMap {
  const connMap = new ConnectivityMap({})
  const obstacleIdGroups = simpleRouteJson.obstacles.map(
    (obstacle) => obstacle.connectedTo,
  )
  const connectionIdGroups = simpleRouteJson.connections.map((connection) =>
    [
      connection.name,
      connection.netConnectionName,
      connection.rootConnectionName,
      ...(connection.mergedConnectionNames ?? []),
      connection.source_trace_id,
      ...connection.pointsToConnect.flatMap((point) => [
        point.pcb_port_id,
        point.pointId,
      ]),
    ].filter(isSrjConnectivityId),
  )
  const traceIdGroups = (simpleRouteJson.traces ?? []).map((trace) =>
    [
      trace.pcb_trace_id,
      trace.connection_name,
      trace.source_trace_id,
      ...(trace.connectsTo ?? []),
    ].filter(isSrjConnectivityId),
  )
  connMap.addConnections(
    [...obstacleIdGroups, ...connectionIdGroups, ...traceIdGroups].filter(
      (idGroup) => idGroup.length > 0,
    ),
  )
  return connMap
}

/** The net of an obstacle, or undefined for copper that belongs to none. */
export function getObstacleNetId(
  obstacle: Obstacle,
  connMap: ConnectivityMap,
): SrjNetId | undefined {
  const [connectedId] = obstacle.connectedTo
  return connectedId === undefined
    ? undefined
    : connMap.getNetConnectedToId(connectedId)
}
