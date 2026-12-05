import { resolvePcbProperty } from "lib/utils/pcbSx/resolve-pcb-property"
import type { SilkscreenText } from "../../../primitive-components/SilkscreenText"
import type { NormalComponent } from "../NormalComponent"

export function hasExplicitSilkscreenTextPosition(
  component: NormalComponent,
  pcbSilkscreenTextId: string,
): boolean {
  const silkscreenChildren = component.selectAll(
    "silkscreentext",
  ) as SilkscreenText[]

  for (const child of silkscreenChildren) {
    const matchesText =
      Boolean(child.pcb_silkscreen_text_ids?.includes(pcbSilkscreenTextId)) ||
      child._parsedProps?.text === component.name

    if (!matchesText) {
      continue
    }

    if (
      child.parent === component &&
      child._footprinterFontSize === undefined
    ) {
      return true
    }

    const resolvedPcbSx = child.getResolvedPcbSx()
    const resolvedX = resolvePcbProperty({
      propertyName: "pcbX",
      resolvedPcbSx,
      pathFromAmpersand: "silkscreentext",
      component: child,
    })
    const resolvedY = resolvePcbProperty({
      propertyName: "pcbY",
      resolvedPcbSx,
      pathFromAmpersand: "silkscreentext",
      component: child,
    })

    if (resolvedX !== undefined || resolvedY !== undefined) {
      return true
    }
  }

  return false
}
