import type { LayerRef } from "circuit-json"
import type { PrimitiveComponent } from "lib/components/base-components/PrimitiveComponent"

/** Convert a footprint-local note face to the corresponding board face. */
export function resolvePcbNoteLayer(
  note: PrimitiveComponent,
  layer?: LayerRef,
) {
  const { maybeFlipLayer } = note._getPcbPrimitiveFlippedHelpers()
  return maybeFlipLayer(layer ?? "top") === "bottom" ? "bottom" : "top"
}
