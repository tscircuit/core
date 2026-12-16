import { getComponentPad } from "./get-component-pad"
import { distance } from "./geometry"
import type { Connection, SimpleRouteJson } from "./types"

/** Keep half-pitch channels on the terminal-centered surface lattice. */
export function getPadAlignedSurfaceStep({
  input,
  connection,
  requested,
}: {
  input: SimpleRouteJson
  connection: Connection
  requested: number
}): number {
  if (!Number.isFinite(requested) || requested <= 0) return requested
  const point = connection.pointsToConnect[0]
  const owner = getComponentPad({ input, connection, point })
  if (!owner) return requested
  const pitch = Math.min(
    ...input.obstacles
      .filter(pad => pad.componentId === owner.componentId &&
        Math.abs(pad.width - owner.width) < 1e-6 &&
        Math.abs(pad.height - owner.height) < 1e-6)
      .map(pad => distance(pad.center, owner.center))
      .filter(span => span > 1e-6),
  )
  if (!Number.isFinite(pitch)) return requested
  const divisions = Math.max(2, 2 * Math.ceil(pitch / requested / 2 - 1e-9))
  return pitch / divisions
}
