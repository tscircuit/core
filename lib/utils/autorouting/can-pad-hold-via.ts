import type { ConnectivityMap } from "circuit-json-to-connectivity-map"
import { getObstacleNetId } from "./get-obstacle-net-id"
import { getViaInPadRules } from "./get-via-in-pad-rules"
import type { Obstacle, SimpleRouteJson } from "./SimpleRouteJson"
import { VIA_IN_PAD_TOLERANCE_MM } from "./via-in-pad-tolerance-mm"

/** A routing problem together with the nets of its copper. */
export interface SrjConnectivityContext {
  simpleRouteJson: SimpleRouteJson
  connMap: ConnectivityMap
}

/**
 * True when a through via drilled at the centre of `pad` stays inside the pad
 * and keeps the via-to-pad clearance from every pad and keepout of another
 * net, on any layer (a passive on the far side under a ball, for example).
 */
export function canPadHoldVia(
  { pad }: { pad: Obstacle },
  { simpleRouteJson, connMap }: SrjConnectivityContext,
): boolean {
  const { viaDiameter, viaToPadClearance } = getViaInPadRules(simpleRouteJson)
  const viaReach = viaDiameter / 2 + viaToPadClearance
  // The via land must not grow the pad.
  if (Math.min(pad.width, pad.height) < viaDiameter - VIA_IN_PAD_TOLERANCE_MM)
    return false
  const padNetId = getObstacleNetId(pad, connMap)
  return !simpleRouteJson.obstacles.some((obstacle) => {
    if (
      obstacle === pad ||
      (padNetId !== undefined &&
        getObstacleNetId(obstacle, connMap) === padNetId)
    )
      return false
    const dx = Math.max(
      Math.abs(obstacle.center.x - pad.center.x) - obstacle.width / 2,
      0,
    )
    const dy = Math.max(
      Math.abs(obstacle.center.y - pad.center.y) - obstacle.height / 2,
      0,
    )
    return Math.hypot(dx, dy) < viaReach - VIA_IN_PAD_TOLERANCE_MM
  })
}
