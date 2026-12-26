import type { Diode } from "lib/components/normal-components/Diode"
import { isFootprinterString } from "lib/components/base-components/NormalComponent/utils/isFootprinterString"
import { resolveDiodeFootprint } from "./resolve-diode-footprint"

/**
 * Remove constructor-time default symbol ports when an attached child
 * `<footprint>` supplies explicit pad labels (for example reversed polarity or
 * custom A/K hints), so stale default aliases cannot short terminals together.
 */
export const removeStaleDiodeSymbolPorts = (
  diode: Pick<
    Diode,
    | "children"
    | "resolveFootprint"
    | "_resolvePinLabels"
    | "_getAllPortsFromChildren"
    | "remove"
  >,
) => {
  const hasFootprintChild = diode.children.some(
    (child) => child.componentName === "Footprint",
  )
  const footprint = diode.resolveFootprint()
  const hasPinLabels = Boolean(diode._resolvePinLabels())
  if (
    !hasFootprintChild ||
    !hasPinLabels ||
    (footprint && isFootprinterString(footprint))
  ) {
    return
  }

  for (const port of diode._getAllPortsFromChildren()) {
    if (
      !port.source_port_id &&
      port.originDescription?.startsWith("schematicSymbol:")
    ) {
      diode.remove(port)
    }
  }
}

/** Shared port defaults for diodes and LEDs, including authored footprint handling. */
export const getDiodePortOptions = (
  diode: Pick<
    Diode,
    "children" | "name" | "resolveFootprint" | "_resolvePinLabels"
  >,
) => {
  const hasFootprintChild = diode.children.some(
    (child) => child.componentName === "Footprint",
  )
  const footprint = diode.resolveFootprint()
  const pinLabels = diode._resolvePinLabels()
  const hasPinLabels = Boolean(pinLabels)
  const isPendingExternalOrCustomFootprint =
    Boolean(footprint) && !isFootprinterString(footprint) && !hasFootprintChild
  const shouldAddDefaultAliases =
    !hasPinLabels &&
    !hasFootprintChild &&
    (!footprint || isFootprinterString(footprint))

  const { positivePin, negativePin } =
    footprint && isFootprinterString(footprint)
      ? resolveDiodeFootprint(footprint, {
          name: diode.name,
          pinLabels,
        })
      : { positivePin: 1, negativePin: 2 }
  return {
    pinCount: 2,
    implicitPinLabels:
      shouldAddDefaultAliases && positivePin !== 1
        ? {
            [`pin${positivePin}`]: ["anode", "pos"],
            [`pin${negativePin}`]: ["cathode", "neg"],
          }
        : undefined,
    ignoreSymbolPorts: !hasPinLabels && isPendingExternalOrCustomFootprint,
    additionalAliases: {
      [`pin${positivePin}`]: shouldAddDefaultAliases
        ? ["anode", "pos", positivePin === 1 ? "left" : "right"]
        : [],
      [`pin${negativePin}`]: shouldAddDefaultAliases
        ? ["cathode", "neg", negativePin === 1 ? "left" : "right"]
        : [],
    },
  }
}
