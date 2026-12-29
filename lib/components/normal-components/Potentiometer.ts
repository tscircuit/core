import {
  potentiometerProps,
  resolveManufacturerPartNumber,
  type PotentiometerPinVariant,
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
        getPotentiometerSymbolName(this._getPinVariant()),
      zodProps: potentiometerProps,
      shouldRenderAsSchematicBox: false,
    }
  }

  private _footprintPinCountCache?: {
    childrenVersion: number
    pinCount: number
  }

  /**
   * A footprint with three pads has a wiper, so use the three-pin variant
   * when pinVariant isn't set. Without a footprint, stay two-pin.
   */
  _getPinVariant(): PotentiometerPinVariant {
    const props = this._parsedProps
    // config is read once before the props are parsed, only for zodProps
    if (!props) return this.props.pinVariant ?? "two_pin"
    if (props.pinVariant) return props.pinVariant
    return this._getFootprintPinCount() === 3 ? "three_pin" : "two_pin"
  }

  /**
   * config is read many times per render, so only recount the footprint's
   * pads when the children change (e.g. when a <footprint> child arrives).
   */
  private _getFootprintPinCount(): number {
    if (
      this._footprintPinCountCache?.childrenVersion !== this._childrenVersion
    ) {
      this._footprintPinCountCache = {
        childrenVersion: this._childrenVersion,
        pinCount: this.getPortsFromFootprint().filter(
          (port) => port._isPrimaryPort,
        ).length,
      }
    }
    return this._footprintPinCountCache.pinCount
  }

  /**
   * A library footprint can load after doInitialSourceRender, so keep the
   * source component's pin variant in step when the ports are rebuilt.
   */
  updateInitializePortsFromChildren(): void {
    super.updateInitializePortsFromChildren()
    if (!this.source_component_id) return
    const pinVariant = this._getPinVariant()
    this.root!.db.source_component.update(this.source_component_id, {
      pin_variant: pinVariant,
      are_pins_interchangeable: pinVariant === "two_pin",
    } as any)
  }

  _getSchematicSymbolDisplayValue(): string | undefined {
    return `${formatSiUnit(this._parsedProps.maxResistance)}Ω`
  }
  doInitialSourceRender() {
    const { db } = this.root!
    const { _parsedProps: props } = this
    const pinVariant = this._getPinVariant()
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
