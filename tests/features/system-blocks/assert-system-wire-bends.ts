import { expect } from "bun:test"
import type { SystemBlockConnection } from "circuit-json"

/** Check inter-block wires for orthogonal segments and unnecessary bends. */
export function assertSystemWireBends(
  connections: SystemBlockConnection[],
  maxBends: number,
) {
  for (const connection of connections) {
    if (
      connection.from_system_block_component_id ===
      connection.to_system_block_component_id
    )
      continue
    const route = connection.route
    expect(route.length - 2).toBeLessThanOrEqual(maxBends)
    for (let index = 1; index < route.length; index++) {
      const end = route[index],
        start = route[index - 1]
      expect(end.cubic_bezier_control_points).toBeUndefined()
      expect(Number(start.x === end.x) + Number(start.y === end.y)).toBe(1)
    }
  }
}
