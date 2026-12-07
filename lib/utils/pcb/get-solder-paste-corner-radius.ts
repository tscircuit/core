import type { PcbSmtPadRect, PcbSmtPadRotatedRect } from "circuit-json"

/** Pad and paste dimensions are aperture-local lengths in mm. */
export function getSolderPasteCornerRadius({
  pcb_smtpad,
  pasteWidth,
  pasteHeight,
  solderPasteMargin,
}: {
  pcb_smtpad: PcbSmtPadRect | PcbSmtPadRotatedRect
  pasteWidth: number
  pasteHeight: number
  solderPasteMargin?: number
}) {
  const radius = pcb_smtpad.corner_radius ?? pcb_smtpad.rect_border_radius
  if (radius === undefined) return {}
  const pasteRadius =
    solderPasteMargin !== undefined
      ? Math.max(radius + solderPasteMargin, 0)
      : radius * 0.7
  return {
    corner_radius: Math.max(
      0,
      Math.min(pasteRadius, pasteWidth / 2, pasteHeight / 2),
    ),
  }
}
