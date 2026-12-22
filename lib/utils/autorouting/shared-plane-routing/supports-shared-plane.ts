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

// This solver measures planar lengths and uses through vias. Explicit
// stackup depths require length matching with via barrel contributions.
// Preserve constrained layer domains and user-supplied traces verbatim.
export function supportsSharedPlane(input: SimpleRouteJson): boolean {
  if (
    !input.differentialPairs?.length ||
    !input.buses?.some((b) => b.maxLengthSkew !== undefined) ||
    input.traces?.length ||
    input.layerDepths ||
    input.allowBlindAndBuriedVias ||
    input.allowJumpers ||
    input.allowViaInPad ||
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
    (input.minViaEdgeToPadEdgeClearance ?? gap) > gap ||
    drill + (input.minViaHoleEdgeToViaHoleEdgeClearance ?? 0) > pad + gap
  )
    return false
  if (
    input.connections.some(
      (c) =>
        c.isOffBoard ||
        c.externallyConnectedPointIds?.length ||
        c.maxViaCount !== undefined ||
        c.maxLength !== undefined ||
        c.pointsToConnect.some((p) => !p.pcb_port_id || p.terminalVia),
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
  if (!pours.length || pours.some((p) => p.layers.some((l) => l !== plane)))
    return false
  const signalLayers = new Set(["top", "bottom"])
  for (let z = 1; z < input.layerCount - 1; z++) signalLayers.add("inner" + z)
  if (!signalLayers.delete(plane)) return false
  if (!coversBoardOutline({ outline: input.outline, pours })) return false
  for (const bus of input.buses ?? []) {
    if (bus.termination?.type === "plane" || !bus.allowedLayers) continue
    const allowed = new Set(bus.allowedLayers)
    for (const layer of signalLayers) if (!allowed.has(layer)) return false
  }
  return true
}
