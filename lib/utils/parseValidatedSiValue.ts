import { z } from "zod"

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

const STANDARD_VALUE_REGEX = /^(\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?\s*(.*)$/
const RKM_INFIX_REGEX =
  /^(\d+)([A-Za-z\u00B5\u03BC])(\d+)([A-Za-z\u03A9\u00B5\u03BC]*)$/
const RKM_LEADING_REGEX =
  /^([A-Za-z\u00B5\u03BC])(\d+)([A-Za-z\u03A9\u00B5\u03BC]*)$/

export interface ValidatedSiValueConfig {
  propName: string
  displayUnit: string
  baseUnits: readonly string[]
  allowZero?: boolean
  allowBarePrefix?: boolean
  extraSuffixMultipliers?: ReadonlyArray<readonly [string, number]>
  rkmBaseUnits?: readonly string[]
}

function isValidNumber(value: number, allowZero: boolean): boolean {
  if (!Number.isFinite(value)) return false
  return allowZero ? value >= 0 : value > 0
}

function buildAllowedSuffixes(
  config: ValidatedSiValueConfig,
): Map<string, number> {
  const suffixes = new Map<string, number>([["", 1]])

  for (const baseUnit of config.baseUnits) {
    suffixes.set(baseUnit, 1)
  }

  for (const [prefix, multiplier] of SI_PREFIX_ENTRIES) {
    if (config.allowBarePrefix) {
      suffixes.set(prefix, multiplier)
    }
    for (const baseUnit of config.baseUnits) {
      suffixes.set(`${prefix}${baseUnit}`, multiplier)
    }
  }

  for (const [meg, multiplier] of SPICE_MEG_MULTIPLIERS) {
    if (config.allowBarePrefix) {
      suffixes.set(meg, multiplier)
    }
    for (const baseUnit of config.baseUnits) {
      suffixes.set(`${meg}${baseUnit}`, multiplier)
    }
  }

  for (const [suffix, multiplier] of config.extraSuffixMultipliers ?? []) {
    suffixes.set(suffix, multiplier)
  }

  return suffixes
}

function buildRkmMultipliers(
  rkmBaseUnits: readonly string[],
): Map<string, number> {
  const map = new Map<string, number>(SI_PREFIX_ENTRIES)
  for (const unit of rkmBaseUnits) {
    map.set(unit, 1)
  }
  return map
}

export function createValidatedSiValueSchema(config: ValidatedSiValueConfig) {
  const allowZero = config.allowZero ?? false
  const allowedSuffixes = buildAllowedSuffixes(config)
  const baseUnitSet = new Set(config.baseUnits)
  const rkmMultipliers = config.rkmBaseUnits
    ? buildRkmMultipliers(config.rkmBaseUnits)
    : null

  const parseValue = (raw: string | number): number | null => {
    if (typeof raw === "number") {
      return isValidNumber(raw, allowZero) ? raw : null
    }

    const trimmed = raw.trim()
    if (trimmed.length === 0) return null

    const standardMatch = STANDARD_VALUE_REGEX.exec(trimmed)
    if (standardMatch) {
      const [, , suffix] = standardMatch
      const multiplier = allowedSuffixes.get(suffix)
      if (multiplier !== undefined) {
        const numericPart = trimmed
          .slice(0, trimmed.length - suffix.length)
          .trim()
        const parsed = Number(numericPart) * multiplier
        return isValidNumber(parsed, allowZero) ? parsed : null
      }
    }

    if (rkmMultipliers) {
      const infixMatch = RKM_INFIX_REGEX.exec(trimmed)
      if (infixMatch) {
        const [, intPart, letter, fracPart, trailingUnit] = infixMatch
        const multiplier = rkmMultipliers.get(letter)
        if (multiplier === undefined) return null
        if (trailingUnit !== "" && !baseUnitSet.has(trailingUnit)) return null

        const parsed = Number(`${intPart}.${fracPart}`) * multiplier
        return isValidNumber(parsed, allowZero) ? parsed : null
      }

      const leadingMatch = RKM_LEADING_REGEX.exec(trimmed)
      if (leadingMatch) {
        const [, letter, fracPart, trailingUnit] = leadingMatch
        const multiplier = rkmMultipliers.get(letter)
        if (multiplier === undefined) return null
        if (trailingUnit !== "" && !baseUnitSet.has(trailingUnit)) return null

        const parsed = Number(`0.${fracPart}`) * multiplier
        return isValidNumber(parsed, allowZero) ? parsed : null
      }
    }

    return null
  }

  return z.union([z.number(), z.string()]).transform((raw, ctx) => {
    const parsed = parseValue(raw)
    if (parsed === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Invalid ${config.propName} value "${String(raw)}". Expected a ${allowZero ? "non-negative" : "positive"} number with at most one SI prefix and optional ${config.displayUnit} unit.`,
      })
      return z.NEVER
    }
    return parsed
  })
}
