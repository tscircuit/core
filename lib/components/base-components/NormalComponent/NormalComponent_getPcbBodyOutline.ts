import type { LayerRef, PcbComponent, Point } from "circuit-json"
import { applyToPoint, compose, flipY, identity } from "transformation-matrix"
import { isFootprintFlipped } from "lib/utils/pcb/transform-footprint-insertion-direction"
import type { NormalComponent } from "./NormalComponent"

/**
 * Authored body points enter the footprint-local right-handed frame in mm
 * (+X right, +Y top, +Z above). Output points are board-world mm. Compose the
 * same owner transform and X reflection used by PCB primitives in
 * PrimitiveComponent._computePcbGlobalTransformBeforeLayout; never mirror Y.
 */
export function NormalComponent_getPcbBodyOutline(
  component: NormalComponent,
  layer: LayerRef,
): PcbComponent["body_outline"] {
  const bodyOutline: Point[] | undefined = component._parsedProps.pcbBodyOutline
  if (!bodyOutline) return undefined
  const footprintToBoardTransform = compose(
    component._computePcbGlobalTransformBeforeLayout(),
    isFootprintFlipped({
      componentLayer: layer,
      originalLayer: component._getFootprintOriginalLayer(),
    })
      ? flipY()
      : identity(),
  )
  return bodyOutline.map((point) =>
    applyToPoint(footprintToBoardTransform, point),
  )
}
