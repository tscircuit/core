import type { ConnectivityMap } from "circuit-json-to-connectivity-map"
import type { SrjNetId } from "./get-srj-connectivity-map"
import type { Obstacle } from "./SimpleRouteJson"

/** The net of an obstacle, or undefined for copper that belongs to none. */
export function getObstacleNetId(
  obstacle: Obstacle,
  connMap: ConnectivityMap,
): SrjNetId | undefined {
  const [connectedId] = obstacle.connectedTo
  if (connectedId === undefined) return undefined
  return connMap.getNetConnectedToId(connectedId)
}
