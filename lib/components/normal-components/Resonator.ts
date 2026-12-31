import { resonatorProps, resolveManufacturerPartNumber } from "@tscircuit/props"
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

const STANDARD_VALUE_REGEX = /^(\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?\s*(.*)$/

const isValidNumber = (value: number, allowZero: boolean) =>
  Number.isFinite(value) && (allowZero ? value >= 0 : value > 0)

const createValidatedResonatorValueSchema = (
  propName: string,
  displayUnit: string,
  baseUnits: readonly string[],
  allowZero: boolean,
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
      return isValidNumber(raw, allowZero) ? raw : null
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
    if (!isValidNumber(parsed, allowZero)) return null

    return Number.parseFloat(parsed.toPrecision(12))
  }

  return z.union([z.number(), z.string()]).transform((raw, ctx) => {
    const parsed = parseValue(raw)
    if (parsed === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Invalid ${propName} value "${String(raw)}". Expected a ${allowZero ? "non-negative" : "positive"} number with at most one SI prefix and optional ${displayUnit} unit.`,
      })
      return z.NEVER
    }
    return parsed
  })
}

const validatedResonatorProps = resonatorProps.extend({
  frequency: createValidatedResonatorValueSchema(
    "frequency",
    "Hz",
    ["Hz", "hz"],
    false,
  ),
  loadCapacitance: createValidatedResonatorValueSchema(
    "loadCapacitance",
    "F",
    ["F", "f"],
    // Existing circuits/tests pass loadCapacitance={0} to omit it from display.
    true,
  ),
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

export class Resonator extends NormalComponent<typeof validatedResonatorProps> {
  get config() {
    return {
      componentName: "Resonator",
      schematicSymbolName:
        this.props.symbolName ?? getResonatorSymbolName(this.props.pinVariant),
      zodProps: validatedResonatorProps,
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
