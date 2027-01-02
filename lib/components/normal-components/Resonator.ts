import { resonatorProps, resolveManufacturerPartNumber } from "@tscircuit/props"
import { NormalComponent } from "../base-components/NormalComponent/NormalComponent"
import type { BaseSymbolName } from "lib/utils/constants"
import { formatSiUnit } from "format-si-unit"

function getResonatorSymbolName(variant: string | undefined): BaseSymbolName {
  switch (variant) {
    case "two_ground_pins":
      return `crystal_4pin`
    case "ground_pin":
      return "resonator"
    case "no_ground":
      return "crystal"
    default:
      return "crystal"
  }
}

export class Resonator extends NormalComponent<typeof resonatorProps> {
  get config() {
    return {
      componentName: "Resonator",
      schematicSymbolName:
        this.props.symbolName ??
        getResonatorSymbolName(this._getResolvedPinVariant()),
      zodProps: resonatorProps,
      shouldRenderAsSchematicBox: false,
    }
  }

  /**
   * The explicit pinVariant prop wins. Without it, a footprint with three
   * pads resolves to ground_pin and one with four pads to two_ground_pins,
   * so the ground connection isn't silently dropped from the schematic.
   * Without a footprint, the default stays no_ground.
   */
  _getResolvedPinVariant(): "no_ground" | "ground_pin" | "two_ground_pins" {
    const props = this._parsedProps ?? this.props
    if (props.pinVariant) return props.pinVariant
    if (props.footprint) {
      const padCount = this.getPortsFromFootprint().length
      if (padCount === 3) return "ground_pin"
      if (padCount === 4) return "two_ground_pins"
    }
    return "no_ground"
  }

  doInitialSourceRender() {
    const { db } = this.root!
    const { _parsedProps: props } = this
    const pinVariant = this._getResolvedPinVariant()
    const source_component = db.source_component.insert({
      ftype: "simple_resonator",
      name: this.name,
      manufacturer_part_number: resolveManufacturerPartNumber(props),
      frequency: props.frequency,
      load_capacitance: props.loadCapacitance,
      supplier_part_numbers: props.supplierPartNumbers,
      pin_variant: pinVariant,
      are_pins_interchangeable:
        pinVariant === "no_ground" || pinVariant === "ground_pin",
      display_name: props.displayName,
    } as any)

    this.source_component_id = source_component.source_component_id
  }

  _getSchematicSymbolDisplayValue(): string | undefined {
    const freqDisplay = `${formatSiUnit(this._parsedProps.frequency)}Hz`
    if (this._parsedProps.loadCapacitance) {
      return `${freqDisplay} / ${formatSiUnit(this._parsedProps.loadCapacitance)}F`
    }
    return freqDisplay
  }
}
