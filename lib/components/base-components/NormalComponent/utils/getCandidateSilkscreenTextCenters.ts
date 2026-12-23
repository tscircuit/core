import type { Bounds } from "@tscircuit/math-utils"

export function getCandidateSilkscreenTextCenters({
  bodyBounds,
  componentCenter,
  currentCenter,
  textWidth,
  textHeight,
  fontSize,
}: {
  bodyBounds: Bounds
  componentCenter: { x: number; y: number }
  currentCenter: { x: number; y: number }
  textWidth: number
  textHeight: number
  fontSize: number
}): Array<{ x: number; y: number }> {
  const cx = componentCenter.x
  const cy = componentCenter.y
  const bodyHalfW = Math.max(
    bodyBounds.maxX - cx,
    cx - bodyBounds.minX,
    (bodyBounds.maxX - bodyBounds.minX) / 2,
  )
  const bodyHalfH = Math.max(
    bodyBounds.maxY - cy,
    cy - bodyBounds.minY,
    (bodyBounds.maxY - bodyBounds.minY) / 2,
  )

  const mirrored = {
    x: 2 * cx - currentCenter.x,
    y: 2 * cy - currentCenter.y,
  }

  const preferVertical =
    Math.abs(currentCenter.y - cy) >= Math.abs(currentCenter.x - cx)

  const candidates: Array<{ x: number; y: number }> = [mirrored]

  for (const gap of [
    Math.max(0.2, fontSize * 0.25),
    Math.max(0.55, fontSize * 0.9),
  ]) {
    const offsetX = bodyHalfW + textWidth / 2 + gap
    const offsetY = bodyHalfH + textHeight / 2 + gap

    const top = { x: cx, y: cy + offsetY }
    const bottom = { x: cx, y: cy - offsetY }
    const right = { x: cx + offsetX, y: cy }
    const left = { x: cx - offsetX, y: cy }

    if (preferVertical) {
      candidates.push(top, bottom, right, left)
    } else {
      candidates.push(left, right, top, bottom)
    }
  }

  const diagGap = Math.max(0.25, fontSize * 0.35)
  const diagX = bodyHalfW + textWidth / 2 + diagGap
  const diagY = bodyHalfH + textHeight / 2 + diagGap
  candidates.push(
    { x: cx + diagX, y: cy + diagY },
    { x: cx - diagX, y: cy + diagY },
    { x: cx + diagX, y: cy - diagY },
    { x: cx - diagX, y: cy - diagY },
  )

  return candidates
}
