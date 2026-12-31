import { fuseProps, resolveManufacturerPartNumber } from "@tscircuit/props"
import { formatSiUnit } from "format-si-unit"
import {
  FTYPE,
  type BaseSymbolName,
  type PassivePorts,
} from "lib/utils/constants"
import { z } from "zod"
import { NormalComponent } from "../base-components/NormalComponent/NormalComponent"

const SI_PREFIX_ENTRIES: ReadonlyArray<readonly [string, number]> = [
  ["T", 1e12],
  ["G", 1e9],
  ["M", 1e6],
  ["K", 1e3],
  ["k", 1e3],
  ["m", 1e-3],
  ["\u00B5", 1e-6],
  ["\u03BC", 1e-6],
  ["u", 1e-6],
  ["n", 1e-9],
  ["p", 1e-12],
  ["f", 1e-15],
]

const STANDARD_VALUE_REGEX = /^(\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?\s*(.*)$/

const createValidatedRatingSchema = (
  propName: string,
  displayUnit: string,
  baseUnits: readonly string[],
) => {
  const allowedSuffixes = new Map<string, number>([["", 1]])
  for (const baseUnit of baseUnits) {
    allowedSuffixes.set(baseUnit, 1)
    for (const [prefix, multiplier] of SI_PREFIX_ENTRIES) {
      allowedSuffixes.set(`${prefix}${baseUnit}`, multiplier)
    }
  }

  const parseValue = (raw: string | number): number | null => {
    if (typeof raw === "number") {
      return Number.isFinite(raw) && raw > 0 ? raw : null
    }

    const trimmed = raw.trim()
    if (trimmed.length === 0) return null

    const match = STANDARD_VALUE_REGEX.exec(trimmed)
    if (!match) return null

    const [, , suffix] = match
    const multiplier = allowedSuffixes.get(suffix)
    if (multiplier === undefined) return null

    const numericPart = trimmed.slice(0, trimmed.length - suffix.length).trim()
    const parsed = Number(numericPart) * multiplier
    if (!Number.isFinite(parsed) || parsed <= 0) return null

    return Number.parseFloat(parsed.toPrecision(12))
  }

  return z.union([z.number(), z.string()]).transform((raw, ctx) => {
    const parsed = parseValue(raw)
    if (parsed === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Invalid ${propName} value "${String(raw)}". Expected a positive number with at most one SI prefix and optional ${displayUnit} unit.`,
      })
      return z.NEVER
    }
    return parsed
  })
}

const validatedFuseProps = fuseProps.extend({
  currentRating: createValidatedRatingSchema("currentRating", "A", ["A", "a"]),
  voltageRating: createValidatedRatingSchema("voltageRating", "V", [
    "V",
    "v",
  ]).optional(),
})

export class Fuse extends NormalComponent<
  typeof validatedFuseProps,
  PassivePorts
> {
  get config() {
    return {
      componentName: "fuse",
      schematicSymbolName: (this.props.symbolName ??
        ("fuse" as BaseSymbolName)) as BaseSymbolName,
      zodProps: validatedFuseProps,
      sourceFtype: FTYPE.simple_fuse,
    }
  }

  _getSchematicSymbolDisplayValue(): string | undefined {
    if (this._parsedProps.schShowRatings === false) {
      return ""
    }

    const current = this._parsedProps.currentRating
    const voltage = this._parsedProps.voltageRating

    return `${formatSiUnit(current)}A / ${formatSiUnit(voltage)}V`
  }

  doInitialSourceRender() {
    const { db } = this.root!
    const { _parsedProps: props } = this

    const currentRating = props.currentRating
    const voltageRating = props.voltageRating

    let display_current_rating: string | undefined
    let display_voltage_rating: string | undefined

    if (props.schShowRatings !== false) {
      display_current_rating = `${formatSiUnit(currentRating)}A`
      display_voltage_rating = `${formatSiUnit(voltageRating)}V`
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
