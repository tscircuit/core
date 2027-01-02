import {
  potentiometerProps,
  resolveManufacturerPartNumber,
} from "@tscircuit/props"
import { NormalComponent } from "../base-components/NormalComponent/NormalComponent"
import type { BaseSymbolName } from "lib/utils/constants"
import { formatSiUnit } from "format-si-unit"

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

export class Potentiometer extends NormalComponent<typeof potentiometerProps> {
  get config() {
    return {
      componentName: "Potentiometer",
      schematicSymbolName:
        this.props.symbolName ??
        getPotentiometerSymbolName(this._getResolvedPinVariant()),
      zodProps: potentiometerProps,
      shouldRenderAsSchematicBox: false,
    }
  }

  /**
   * The explicit pinVariant prop wins. Without it, a footprint with three
   * pads (e.g. footprint="potentiometer") gets the three-pin symbol so the
   * wiper connection isn't silently dropped from the schematic. Without a
   * footprint, the default stays two_pin.
   */
  _getResolvedPinVariant(): "two_pin" | "three_pin" {
    const props = this._parsedProps ?? this.props
    if (props.pinVariant) return props.pinVariant
    if (props.footprint && this.getPortsFromFootprint().length === 3) {
      return "three_pin"
    }
    return "two_pin"
  }
  _getSchematicSymbolDisplayValue(): string | undefined {
    return `${formatSiUnit(this._parsedProps.maxResistance)}Ω`
  }
  doInitialSourceRender() {
    const { db } = this.root!
    const { _parsedProps: props } = this
    const pinVariant = this._getResolvedPinVariant()
    const source_component = db.source_component.insert({
      ftype: "simple_potentiometer",
      name: this.name,
      manufacturer_part_number: resolveManufacturerPartNumber(props),
      supplier_part_numbers: props.supplierPartNumbers,
      max_resistance: props.maxResistance,
      pin_variant: pinVariant,
      are_pins_interchangeable: pinVariant === "two_pin",
      display_name: props.displayName,
      display_max_resistance: this._getSchematicSymbolDisplayValue(),
    } as any)
    this.source_component_id = source_component.source_component_id
  }
}
