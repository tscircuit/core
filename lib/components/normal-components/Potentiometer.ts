import {
  potentiometerProps,
  resolveManufacturerPartNumber,
} from "@tscircuit/props"
import { fp } from "@tscircuit/footprinter"
import { NormalComponent } from "../base-components/NormalComponent/NormalComponent"
import type { BaseSymbolName } from "lib/utils/constants"
import { formatSiUnit } from "format-si-unit"
import { isFootprinterString } from "../base-components/NormalComponent/utils/isFootprinterString"

type PotentiometerPinVariant = "two_pin" | "three_pin"

function getPotentiometerSymbolName(
  variant: PotentiometerPinVariant,
): BaseSymbolName {
  return variant === "three_pin" ? "potentiometer3" : "potentiometer2"
}

/**
 * Count the copper pads a footprinter string produces. Returns null when the
 * footprint is not a footprinter string (a URL, a library reference, a
 * footprint component) or cannot be parsed, so callers can keep their default.
 */
function getFootprinterPadCount(footprint: unknown): number | null {
  if (!isFootprinterString(footprint)) return null
  try {
    const soup = fp.string(footprint).soup() as Array<{ type?: string }>
    const padCount = soup.filter(
      (element) =>
        element.type === "pcb_smtpad" || element.type === "pcb_plated_hole",
    ).length
    return padCount > 0 ? padCount : null
  } catch {
    return null
  }
}

export class Potentiometer extends NormalComponent<typeof potentiometerProps> {
  private _resolvedPinVariant?: PotentiometerPinVariant

  /**
   * An explicit pinVariant always wins. Without one, a three-pad footprint means
   * the wiper is actually wired, so it gets the three-pin symbol instead of the
   * two-pin one that silently drops pin3 from the schematic.
   */
  _getPinVariant(): PotentiometerPinVariant {
    const explicit = this.props.pinVariant ?? this._parsedProps?.pinVariant
    if (explicit === "two_pin" || explicit === "three_pin") return explicit
    if (!this._resolvedPinVariant) {
      const padCount = getFootprinterPadCount(
        this.props.footprint ?? this._parsedProps?.footprint,
      )
      this._resolvedPinVariant = padCount === 3 ? "three_pin" : "two_pin"
    }
    return this._resolvedPinVariant
  }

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
