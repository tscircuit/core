import type { LayerRef, Point } from "circuit-json"
import type { NormalComponent } from "lib/components/base-components/NormalComponent"
import { isFootprintFlipped } from "lib/utils/pcb/transform-footprint-insertion-direction"
import { applyToPoint, compose, flipY, identity } from "transformation-matrix"

/**
 * Authored body points enter the footprint-local right-handed frame in mm
 * (+X right, +Y top, +Z above). Output points are board-world mm. Compose the
 * same owner transform and X reflection used by PCB primitives in
 * PrimitiveComponent._computePcbGlobalTransformBeforeLayout; never mirror Y.
 */
export function getPcbBodyOutline(
  component: NormalComponent,
  layer: LayerRef,
): Point[] | undefined {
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
