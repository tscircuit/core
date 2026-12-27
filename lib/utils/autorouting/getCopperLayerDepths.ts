import type { PcbStackup } from "circuit-json"
import type { IsolatedCircuit } from "lib/IsolatedCircuit"
import { hasImplicitPcbStackup } from "./has-implicit-pcb-stackup"

/** Copper center depths in mm below the top of the stack, including mask
 * and dielectric thickness. Live routing uses estimated via lengths when
 * the board's inferred stackup is the only construction available.
 */
export function getCopperLayerDepths(
  stackup: PcbStackup | null | undefined,
  root?: IsolatedCircuit | null,
): Record<string, number> | undefined {
  if (!stackup || hasImplicitPcbStackup(stackup.pcb_board_id, root)) return

  const depths: Record<string, number> = {}
  let depth = 0
  for (const layer of stackup.layers) {
    if (layer.layer_type === "copper") {
      depths[layer.layer] = depth + layer.thickness / 2
    }
    depth += layer.thickness ?? 0
  }
  return depths
}
