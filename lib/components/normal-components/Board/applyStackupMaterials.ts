import { jlcSoldermaskOverCopper } from "@tscircuit/jlcpcb-manufacturing-specs"
import type { PcbStackupLayer } from "circuit-json"
import type { Board } from "./Board"

/** Apply explicitly uniform board values without mutating imported or shared catalog layers. */
export function applyStackupMaterials({
  layers,
  materials,
  jlc,
}: {
  layers: PcbStackupLayer[]
  materials: Board["_parsedProps"]["pcbStackupMaterials"]
  jlc: boolean
}): PcbStackupLayer[] {
  if (!materials) return structuredClone(layers)
  const {
    copperConductivitySm,
    copperRoughnessRmsUm,
    permittivityFrequencyHz,
    laminateLossTangent,
    maskThicknessMm,
    maskRelativePermittivity,
    maskLossTangent,
  } = materials
  const stack = structuredClone(layers)
  if (
    !stack.some((layer) => layer.layer_type === "soldermask") &&
    (jlc ||
      maskThicknessMm !== undefined ||
      maskRelativePermittivity !== undefined ||
      maskLossTangent !== undefined)
  ) {
    let mask: PcbStackupLayer = { layer_type: "soldermask" }
    if (jlc) mask = jlcSoldermaskOverCopper
    stack.unshift({ ...mask })
    stack.push({ ...mask })
  }
  for (const [index, layer] of stack.entries()) {
    if (layer.layer_type === "copper") {
      if (copperConductivitySm !== undefined)
        layer.electrical_conductivity_s_per_m = copperConductivitySm
      if (copperRoughnessRmsUm !== undefined)
        layer.rms_surface_roughness = copperRoughnessRmsUm / 1000
      continue
    }
    if (permittivityFrequencyHz !== undefined)
      layer.dielectric_properties_frequency_hz = permittivityFrequencyHz
    if (layer.layer_type === "dielectric") {
      if (laminateLossTangent !== undefined)
        layer.loss_tangent = laminateLossTangent
      continue
    }
    if (maskThicknessMm !== undefined) layer.thickness = maskThicknessMm
    if (maskRelativePermittivity !== undefined)
      layer.relative_permittivity = maskRelativePermittivity
    if (maskLossTangent !== undefined) layer.loss_tangent = maskLossTangent
    if (layer.thickness === 0) {
      stack[index] = { layer_type: "soldermask", thickness: 0 }
    }
  }
  return stack
}
