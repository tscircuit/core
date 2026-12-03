import {
  type PotentiometerPinVariant,
  resolveManufacturerPartNumber,
} from "@tscircuit/props"
import type { SourceSimplePotentiometer } from "circuit-json"
import { formatSiUnit } from "format-si-unit"
import type { BaseSymbolName } from "lib/utils/constants"
import { NormalComponent } from "../base-components/NormalComponent/NormalComponent"
import {
  type PotentiometerTaper,
  extendedPotentiometerProps,
} from "./potentiometer-props"

type PotentiometerSourceInsertFields = Omit<
  SourceSimplePotentiometer,
  "type" | "source_component_id"
> & {
  pin_variant?: PotentiometerPinVariant
  sim_wiper_position?: number
  taper?: PotentiometerTaper
}

function getPotentiometerSymbolName(
  variant: string | undefined,
): BaseSymbolName {
  switch (variant) {
    case "three_pin":
      return "potentiometer3"
    case "two_pin":
      return "potentiometer2"
    default:
      return "potentiometer2"
  }
}

export class Potentiometer extends NormalComponent<
  typeof extendedPotentiometerProps
> {
  get config() {
    return {
      componentName: "Potentiometer",
      schematicSymbolName:
        this.props.symbolName ??
        getPotentiometerSymbolName(this.props.pinVariant),
      zodProps: extendedPotentiometerProps,
      shouldRenderAsSchematicBox: false,
    }
  }
  _getSchematicSymbolDisplayValue(): string | undefined {
    return `${formatSiUnit(this._parsedProps.maxResistance)}Ω`
  }
  doInitialSourceRender() {
    const { db } = this.root!
    const { _parsedProps: props } = this
    const pinVariant = props.pinVariant || "two_pin"
    const sourcePotentiometerFields: PotentiometerSourceInsertFields = {
      ftype: "simple_potentiometer",
      name: this.name,
      manufacturer_part_number: resolveManufacturerPartNumber(props),
      supplier_part_numbers: props.supplierPartNumbers,
      max_resistance: props.maxResistance,
      pin_variant: pinVariant,
      are_pins_interchangeable: pinVariant === "two_pin",
      display_name: props.displayName,
      display_max_resistance: this._getSchematicSymbolDisplayValue(),
      ...(props.simWiperPosition !== undefined
        ? { sim_wiper_position: props.simWiperPosition }
        : {}),
      ...(props.taper !== undefined ? { taper: props.taper } : {}),
    }
    const sourcePotentiometer = db.source_component.insert(
      sourcePotentiometerFields,
    )
    this.source_component_id = sourcePotentiometer.source_component_id
  }
}
