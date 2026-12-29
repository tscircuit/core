import { getCopperLayerNames } from "@tscircuit/fanout-solver"
import { coversBoardOutline } from "../getUnbrokenCopperPourObstacles"
import type { SimpleRouteJson } from "../SimpleRouteJson"

function isConvex(points: NonNullable<SimpleRouteJson["outline"]>): boolean {
  let winding = 0
  for (const [i, b] of points.entries()) {
    const a = points[(i + points.length - 1) % points.length]
    const c = points[(i + 1) % points.length]
    const cross = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x)
    if (Math.abs(cross) < 1e-10) continue
    const sign = Math.sign(cross)
    if (winding && sign !== winding) return false
    winding = sign
  }
  return winding !== 0
}

// Preserve constrained layer domains and user-supplied traces verbatim.
export function supportsSharedPlane(input: SimpleRouteJson): boolean {
  if (
    !input.differentialPairs?.length ||
    !input.buses?.some((b) => b.maxLengthSkew !== undefined) ||
    input.traces?.length ||
    input.allowBlindAndBuriedVias ||
    input.allowJumpers ||
    !input.outline ||
    input.layerCount < 3 ||
    !isConvex(input.outline)
  )
    return false
  const gap = input.minTraceToPadEdgeClearance
  const pad = input.minViaPadDiameter
  const drill = input.minViaHoleDiameter
  if (
    !gap ||
    !pad ||
    !drill ||
    !input.minBoardEdgeClearance ||
    !input.minTraceToHoleEdgeClearance ||
    drill + (input.minViaHoleEdgeToViaHoleEdgeClearance ?? 0) >
      pad +
        Math.max(
          input.defaultObstacleMargin ?? gap,
          input.minViaEdgeToPadEdgeClearance ?? gap,
        )
  )
    return false
  if (
    input.connections.some(
      (c) =>
        c.isOffBoard ||
        c.externallyConnectedPointIds?.length ||
        c.maxViaCount !== undefined ||
        c.maxLength !== undefined ||
        c.pointsToConnect.some(
          (p) => !p.pcb_port_id || ("terminalVia" in p && p.terminalVia),
        ),
    )
  )
    return false
  const planes = new Set(
    input.buses?.flatMap((b) =>
      b.termination?.type === "plane" ? [b.termination.layer] : [],
    ),
  )
  if (planes.size !== 1) return false
  const [plane] = planes
  if (plane === "top" || plane === "bottom") return false
  const pours = input.obstacles.filter((o) => o.isCopperPour)
  const byLayer = Map.groupBy(pours, (p) => p.layers[0])
  if (!byLayer.has(plane)) return false
  const layers = getCopperLayerNames(input.layerCount)
  for (const [layer, regions] of byLayer) {
    if (layer === "top" || layer === "bottom" || !layers.includes(layer))
      return false
    if (regions.some((p) => p.layers.length !== 1)) return false
    if (!coversBoardOutline({ outline: input.outline, pours: regions }))
      return false
  }
  return true
}
