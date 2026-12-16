import { getComponentPad } from "./get-component-pad"
import { distance } from "./geometry"
import { signalWidth } from "./repair-bus-dogbones"
import type { Connection, SimpleRouteJson } from "./types"

/** Resolve a native inter-pad wire channel that a coarser raster can miss. */
export function getSurfaceChannelGrid({
  input,
  connection,
  bounds,
  step,
  maxCells,
}: {
  input: SimpleRouteJson
  connection: Connection
  bounds: SimpleRouteJson["bounds"]
  step: number
  maxCells: number
}): { minX: number; minY: number; step: number } | undefined {
  const point = connection.pointsToConnect[0]
  const owner = getComponentPad({ input, connection, point })
  if (!owner || distance(point, owner.center) > 1e-6) return
  const pitch = Math.min(
    ...input.obstacles
      .filter(
        (pad) =>
          pad.componentId === owner.componentId &&
          Math.abs(pad.width - owner.width) < 1e-6 &&
          Math.abs(pad.height - owner.height) < 1e-6,
      )
      .map((pad) => distance(pad.center, owner.center))
      .filter((span) => span > 1e-6),
  )
  if (!Number.isFinite(pitch)) return
  const clearance =
    input.minTraceToPadEdgeClearance ?? input.defaultObstacleMargin ?? 0.075
  const channel =
    pitch -
    Math.max(owner.width, owner.height) -
    signalWidth(input, connection) -
    2 * clearance
  if (channel <= 0 || channel >= step) return
  const halfSteps = pitch / (2 * step)
  const xSteps = (point.x - bounds.minX) / step
  const ySteps = (point.y - bounds.minY) / step
  if (
    Math.abs(halfSteps - Math.round(halfSteps)) < 1e-6 &&
    Math.abs(xSteps - Math.round(xSteps)) < 1e-6 &&
    Math.abs(ySteps - Math.round(ySteps)) < 1e-6
  )
    return
  const alignedStep = pitch / Math.max(2, 2 * Math.ceil(halfSteps - 1e-9))
  const columns = Math.floor((bounds.maxX - bounds.minX) / alignedStep) + 1
  const rows = Math.floor((bounds.maxY - bounds.minY) / alignedStep) + 1
  if (columns * rows > maxCells) return
  return {
    minX:
      point.x + Math.ceil((bounds.minX - point.x) / alignedStep) * alignedStep,
    minY:
      point.y + Math.ceil((bounds.minY - point.y) / alignedStep) * alignedStep,
    step: alignedStep,
  }
}
