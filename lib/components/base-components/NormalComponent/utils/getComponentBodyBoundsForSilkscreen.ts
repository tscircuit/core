import { type Bounds, getBoundingBox } from "@tscircuit/math-utils"
import type { LayerRef } from "circuit-json"
import type { NormalComponent } from "../NormalComponent"

export function getComponentBodyBoundsForSilkscreen(
  component: NormalComponent,
  layer: LayerRef,
): Bounds {
  const padBounds = component._getPcbCircuitJsonBounds()
  const baseBounds = getBoundingBox({
    center: padBounds.center,
    width: padBounds.width,
    height: padBounds.height,
  })

  if (!component.root || !component.pcb_component_id) {
    return baseBounds
  }

  let minX = baseBounds.minX
  let maxX = baseBounds.maxX
  let minY = baseBounds.minY
  let maxY = baseBounds.maxY

  const { db } = component.root
  const silkscreenPaths = db.pcb_silkscreen_path.list({
    pcb_component_id: component.pcb_component_id,
  })

  for (const path of silkscreenPaths) {
    if (path.layer !== layer) continue
    const halfStroke = (path.stroke_width ?? 0.1) / 2
    for (const pt of path.route) {
      if (pt.x - halfStroke < minX) minX = pt.x - halfStroke
      if (pt.x + halfStroke > maxX) maxX = pt.x + halfStroke
      if (pt.y - halfStroke < minY) minY = pt.y - halfStroke
      if (pt.y + halfStroke > maxY) maxY = pt.y + halfStroke
    }
  }

  const silkscreenRects = db.pcb_silkscreen_rect.list({
    pcb_component_id: component.pcb_component_id,
  })

  for (const rect of silkscreenRects) {
    if (rect.layer !== layer) continue
    const halfW = rect.width / 2
    const halfH = rect.height / 2
    if (rect.center.x - halfW < minX) minX = rect.center.x - halfW
    if (rect.center.x + halfW > maxX) maxX = rect.center.x + halfW
    if (rect.center.y - halfH < minY) minY = rect.center.y - halfH
    if (rect.center.y + halfH > maxY) maxY = rect.center.y + halfH
  }

  return { minX, maxX, minY, maxY }
}
