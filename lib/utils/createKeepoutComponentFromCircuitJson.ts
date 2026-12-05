import { layer_ref } from "circuit-json"
import type { PCBKeepout } from "circuit-json"
import { Keepout } from "lib/components/primitive-components/Keepout"

export const createKeepoutComponentFromCircuitJson = (
  elm: PCBKeepout,
): Keepout | null => {
  const rawAllowCopperPour = Reflect.get(elm, "allow_copper_pour")
  const allowCopperPour =
    typeof rawAllowCopperPour === "boolean" ? rawAllowCopperPour : undefined

  if (elm.shape === "circle") {
    return new Keepout({
      warningOnly: elm.warning_only,
      allowTraces: elm.allow_traces,
      allowPlacements: elm.allow_placements,
      allowCopperPour,
      layers: elm.layers.map((layer) => layer_ref.parse(layer)),
      pcbX: elm.center.x,
      pcbY: elm.center.y,
      shape: "circle",
      radius: elm.radius,
    })
  }

  if (elm.shape === "rect") {
    return new Keepout({
      warningOnly: elm.warning_only,
      allowTraces: elm.allow_traces,
      allowPlacements: elm.allow_placements,
      allowCopperPour,
      layers: elm.layers.map((layer) => layer_ref.parse(layer)),
      pcbX: elm.center.x,
      pcbY: elm.center.y,
      shape: "rect",
      width: elm.width,
      height: elm.height,
    })
  }

  return null
}
