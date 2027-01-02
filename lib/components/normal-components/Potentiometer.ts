import {
  potentiometerProps,
  resolveManufacturerPartNumber,
} from "@tscircuit/props"
import { formatSiUnit } from "format-si-unit"
import type { BaseSymbolName } from "lib/utils/constants"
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

const SPICE_MEG_MULTIPLIERS: ReadonlyArray<readonly [string, number]> = [
  ["meg", 1e6],
  ["Meg", 1e6],
  ["MEG", 1e6],
]

const RESISTANCE_BASE_UNITS: readonly string[] = ["Ω", "ohm", "Ohm", "R", "r"]

const EXTRA_RESISTANCE_SUFFIXES: ReadonlyArray<readonly [string, number]> = [
  ["milliohm", 1e-3],
  ["megohm", 1e6],
  ["Megohm", 1e6],
]

const RKM_BASE_UNITS: readonly string[] = ["R", "r"]

const STANDARD_VALUE_REGEX = /^(\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?\s*(.*)$/
const RKM_INFIX_REGEX =
  /^(\d+)([A-Za-z\u00B5\u03BC])(\d+)([A-Za-z\u03A9\u00B5\u03BC]*)$/
const RKM_LEADING_REGEX =
  /^([A-Za-z\u00B5\u03BC])(\d+)([A-Za-z\u03A9\u00B5\u03BC]*)$/

const ALLOWED_RESISTANCE_SUFFIXES = (() => {
  const suffixes = new Map<string, number>([["", 1]])
  for (const baseUnit of RESISTANCE_BASE_UNITS) {
    suffixes.set(baseUnit, 1)
  }
  for (const [prefix, multiplier] of SI_PREFIX_ENTRIES) {
    suffixes.set(prefix, multiplier)
    for (const baseUnit of RESISTANCE_BASE_UNITS) {
      suffixes.set(`${prefix}${baseUnit}`, multiplier)
    }
  }
  for (const [meg, multiplier] of SPICE_MEG_MULTIPLIERS) {
    suffixes.set(meg, multiplier)
    for (const baseUnit of RESISTANCE_BASE_UNITS) {
      suffixes.set(`${meg}${baseUnit}`, multiplier)
    }
  }
  for (const [suffix, multiplier] of EXTRA_RESISTANCE_SUFFIXES) {
    suffixes.set(suffix, multiplier)
  }
  return suffixes
})()

const RESISTANCE_BASE_UNIT_SET = new Set(RESISTANCE_BASE_UNITS)

const RKM_MULTIPLIERS = (() => {
  const map = new Map<string, number>(SI_PREFIX_ENTRIES)
  for (const unit of RKM_BASE_UNITS) {
    map.set(unit, 1)
  }
  return map
})()

function normalizePositiveResistance(value: number): number | null {
  if (!Number.isFinite(value) || value <= 0) return null
  return Number.parseFloat(value.toPrecision(12))
}

function parseValidatedMaxResistance(raw: string | number): number | null {
  if (typeof raw === "number") {
    return Number.isFinite(raw) && raw > 0 ? raw : null
  }

  const trimmed = raw.trim()
  if (trimmed.length === 0) return null

  const standardMatch = STANDARD_VALUE_REGEX.exec(trimmed)
  if (standardMatch) {
    const [, , suffix] = standardMatch
    const multiplier = ALLOWED_RESISTANCE_SUFFIXES.get(suffix)
    if (multiplier !== undefined) {
      const numericPart = trimmed
        .slice(0, trimmed.length - suffix.length)
        .trim()
      return normalizePositiveResistance(Number(numericPart) * multiplier)
    }
  }

  const infixMatch = RKM_INFIX_REGEX.exec(trimmed)
  if (infixMatch) {
    const [, intPart, letter, fracPart, trailingUnit] = infixMatch
    const multiplier = RKM_MULTIPLIERS.get(letter)
    if (multiplier === undefined) return null
    if (trailingUnit !== "" && !RESISTANCE_BASE_UNIT_SET.has(trailingUnit)) {
      return null
    }
    return normalizePositiveResistance(
      Number(`${intPart}.${fracPart}`) * multiplier,
    )
  }

  const leadingMatch = RKM_LEADING_REGEX.exec(trimmed)
  if (leadingMatch) {
    const [, letter, fracPart, trailingUnit] = leadingMatch
    const multiplier = RKM_MULTIPLIERS.get(letter)
    if (multiplier === undefined) return null
    if (trailingUnit !== "" && !RESISTANCE_BASE_UNIT_SET.has(trailingUnit)) {
      return null
    }
    return normalizePositiveResistance(Number(`0.${fracPart}`) * multiplier)
  }

  return null
}

const validatedPotentiometerProps = potentiometerProps.extend({
  maxResistance: z.union([z.number(), z.string()]).transform((raw, ctx) => {
    const parsed = parseValidatedMaxResistance(raw)
    if (parsed === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Invalid maxResistance value "${String(raw)}". Expected a positive number with at most one SI prefix and optional Ω unit.`,
      })
      return z.NEVER
    }
    return parsed
  }),
})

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
  typeof validatedPotentiometerProps
> {
  get config() {
    return {
      componentName: "Potentiometer",
      schematicSymbolName:
        this.props.symbolName ??
        getPotentiometerSymbolName(this.props.pinVariant),
      zodProps: validatedPotentiometerProps,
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
