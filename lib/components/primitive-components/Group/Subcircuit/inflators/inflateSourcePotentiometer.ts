import type { PotentiometerPinVariant } from "@tscircuit/props"
import type { SourceSimplePotentiometer } from "circuit-json"
import { Potentiometer } from "lib/components/normal-components/Potentiometer"
import type { PotentiometerTaper } from "lib/components/normal-components/potentiometer-props"
import type { InflatorContext } from "../InflatorFn"
import { getInflatedPcbPlacement } from "./getInflatedPcbPlacement"
import { inflateFootprintComponent } from "./inflateFootprintComponent"

type InflatedPotentiometerSourceElement = SourceSimplePotentiometer & {
  pin_variant?: PotentiometerPinVariant
  sim_wiper_position?: number
  taper?: PotentiometerTaper
}

export function inflateSourcePotentiometer(
  sourceElm: InflatedPotentiometerSourceElement,
  inflatorContext: InflatorContext,
) {
  const { injectionDb, subcircuit, groupsMap } = inflatorContext

  const pcbElm = injectionDb.pcb_component.getWhere({
    source_component_id: sourceElm.source_component_id,
  })

  const { pcbX, pcbY } = getInflatedPcbPlacement({
    pcbComponent: pcbElm,
    sourceGroupId: sourceElm.source_group_id,
    inflatorContext,
  })

  const sourcePorts = injectionDb.source_port.list({
    source_component_id: sourceElm.source_component_id,
  })
  const inferredPinVariant =
    sourceElm.pin_variant ??
    (sourcePorts.some(
      (port) => port.pin_number === 3 || port.name === "pin3",
    ) || sourcePorts.length >= 3
      ? "three_pin"
      : undefined)

  const potentiometer = new Potentiometer({
    name: sourceElm.name,
    maxResistance: sourceElm.max_resistance,
    pinVariant: inferredPinVariant,
    simWiperPosition: sourceElm.sim_wiper_position,
    taper: sourceElm.taper,
    manufacturerPartNumber: sourceElm.manufacturer_part_number,
    supplierPartNumbers: sourceElm.supplier_part_numbers ?? undefined,
    displayName: sourceElm.display_name,
    layer: pcbElm?.layer,
    pcbX,
    pcbY,
    pcbRotation: pcbElm?.rotation,
    doNotPlace: pcbElm?.do_not_place,
    obstructsWithinBounds: pcbElm?.obstructs_within_bounds,
  })

  if (pcbElm) {
    const footprint = inflateFootprintComponent(pcbElm, {
      ...inflatorContext,
      normalComponent: potentiometer,
    })

    if (footprint) {
      potentiometer.add(footprint)
    }
  }

  if (sourceElm.source_group_id && groupsMap?.has(sourceElm.source_group_id)) {
    groupsMap.get(sourceElm.source_group_id)!.add(potentiometer)
  } else {
    subcircuit.add(potentiometer)
  }
}
