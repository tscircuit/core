import { fuseProps, resolveManufacturerPartNumber } from "@tscircuit/props"
import {
  FTYPE,
  type BaseSymbolName,
  type PassivePorts,
} from "lib/utils/constants"
import { NormalComponent } from "../base-components/NormalComponent/NormalComponent"
import { formatSiUnit, parseAndConvertSiUnit } from "format-si-unit"

const parseOptionalVoltageRating = (
  voltageRating: number | string | undefined,
): number | null => {
  if (voltageRating == null) return null
  if (typeof voltageRating === "string" && voltageRating.trim() === "") {
    return null
  }
  return parseAndConvertSiUnit(voltageRating, "V").value
}

export class Fuse extends NormalComponent<typeof fuseProps, PassivePorts> {
  get config() {
    return {
      componentName: "fuse",
      schematicSymbolName: (this.props.symbolName ??
        ("fuse" as BaseSymbolName)) as BaseSymbolName,
      zodProps: fuseProps,
      sourceFtype: FTYPE.simple_fuse,
    }
  }

  _getSchematicSymbolDisplayValue(): string | undefined {
    if (this._parsedProps.schShowRatings === false) {
      return ""
    }

    const rawCurrent = this._parsedProps.currentRating

    const current = parseAndConvertSiUnit(rawCurrent, "A").value
    const voltage = parseOptionalVoltageRating(this._parsedProps.voltageRating)

    const currentDisplay =
      current == null ? undefined : `${formatSiUnit(current)}A`
    const voltageDisplay =
      voltage == null ? undefined : `${formatSiUnit(voltage)}V`

    const ratings = [currentDisplay, voltageDisplay].filter(
      (rating): rating is string => Boolean(rating),
    )
    return ratings.length > 0 ? ratings.join(" / ") : undefined
  }

  doInitialSourceRender() {
    const { db } = this.root!
    const { _parsedProps: props } = this

    const currentRating = parseAndConvertSiUnit(props.currentRating, "A").value

    const voltageRating = parseOptionalVoltageRating(props.voltageRating)

    let display_current_rating: string | undefined
    let display_voltage_rating: string | undefined

    if (props.schShowRatings !== false) {
      if (currentRating != null) {
        display_current_rating = `${formatSiUnit(currentRating)}A`
      }
      if (voltageRating != null) {
        display_voltage_rating = `${formatSiUnit(voltageRating)}V`
      }
    }

    const source_component = db.source_component.insert({
      name: this.name,
      ftype: FTYPE.simple_fuse,
      manufacturer_part_number: resolveManufacturerPartNumber(props),
      supplier_part_numbers: props.supplierPartNumbers,
      ...(currentRating != null ? { current_rating_amps: currentRating } : {}),
      ...(voltageRating != null ? { voltage_rating_volts: voltageRating } : {}),
      display_current_rating,
      display_voltage_rating,
      display_name: props.displayName,
    } as any)

    this.source_component_id = source_component.source_component_id
  }
}
