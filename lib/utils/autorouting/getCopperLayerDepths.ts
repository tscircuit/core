import type { PcbStackup } from "circuit-json"

/** Copper center depths in mm below the top of the stack, including mask
 * and dielectric thickness. Board thickness alone cannot locate inner layers. */
export function getCopperLayerDepths(
  stackup: PcbStackup,
): Record<string, number> {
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
