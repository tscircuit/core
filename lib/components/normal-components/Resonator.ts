import { resonatorProps, resolveManufacturerPartNumber } from "@tscircuit/props"
import { NormalComponent } from "../base-components/NormalComponent/NormalComponent"
import type { BaseSymbolName } from "lib/utils/constants"
import { createElectricalSiZodSchema } from "lib/utils/si-unit-parser"
import { formatSiUnit } from "format-si-unit"

const resonatorZodProps = resonatorProps.extend({
  frequency: createElectricalSiZodSchema({
    expectedUnit: "Hz",
    propName: "frequency",
  }),
  loadCapacitance: createElectricalSiZodSchema({
    expectedUnit: "F",
    propName: "loadCapacitance",
    precision: 12,
  }),
})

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
        this.props.symbolName ?? getResonatorSymbolName(this.props.pinVariant),
      zodProps: resonatorZodProps,
      shouldRenderAsSchematicBox: false,
    }
  }

  doInitialSourceRender() {
    const { db } = this.root!
    const { _parsedProps: props } = this
    const pinVariant = props.pinVariant || "no_ground"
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
