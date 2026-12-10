import { type BaseTscircuitUnit, parseAndConvertSiUnit } from "format-si-unit"
import { z } from "zod"

export type ElectricalUnit = Extract<
  BaseTscircuitUnit,
  "Ω" | "F" | "H" | "V" | "A" | "Hz"
>

type UnityRadixCharacter =
  | "R"
  | "r"
  | "Ω"
  | "F"
  | "H"
  | "h"
  | "V"
  | "v"
  | "A"
  | "a"

type SpiceMegUnitSuffix = "ohm" | "ohms" | "Ω" | "hz" | "v" | "a" | "f" | "h"

const STRICT_NUMERIC_LITERAL_RE =
  /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/

const ZERO_NUMERIC_LITERAL_RE = /^[+-]?0*(?:\.0*)?(?:[eE][+-]?\d+)?$/

const SPICE_MEG_RE =
  /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*meg(ohms?|Ω|hz|v|a|f|h)?$/i

// Lowercase `f` is excluded from unity radix letters because `f` is the femto
// SI prefix (`4f7` -> 4.7 fF); uppercase `F` is the Farad unity radix (`2F2` -> 2.2 F).
const RKM_UNITY_RADIX_RE = /^([+-]?\d*)([RrΩVvFHhAa])(\d+)$/

const RKM_SI_PREFIX_RE =
  /^([+-]?\d*)([fpnuµμmkKMGT])(\d+)\s*(Ω|ohms?|Ohms?|OHMS?|F|H|h|V|v|A|a|Hz|[hH][zZ])?$/

const STANDARD_VALUE_WITH_UNIT_RE =
  /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*([^\d\s+-][^\d\s]*)$/

const UNITY_RADIX_TO_BASE_UNIT: Record<UnityRadixCharacter, ElectricalUnit> = {
  R: "Ω",
  r: "Ω",
  Ω: "Ω",
  F: "F",
  H: "H",
  h: "H",
  V: "V",
  v: "V",
  A: "A",
  a: "A",
}

const SPICE_MEG_SUFFIX_TO_CANONICAL: Record<
  SpiceMegUnitSuffix,
  ElectricalUnit
> = {
  ohm: "Ω",
  ohms: "Ω",
  Ω: "Ω",
  hz: "Hz",
  v: "V",
  a: "A",
  f: "F",
  h: "H",
}

const UNIT_EXAMPLE_BY_UNIT: Record<ElectricalUnit, string> = {
  Ω: '"10k", "4k7", "100Ω"',
  F: '"100nF", "2u2", "10µF"',
  H: '"10uH", "4u7", "10mH"',
  V: '"5V", "3V3", "100mV"',
  A: '"500mA", "1A5", "2A"',
  Hz: '"16MHz", "32.768kHz", "440Hz"',
}

function normalizeRkmIntegerPart(rawIntPart: string) {
  if (rawIntPart === "" || rawIntPart === "+") return "0"
  if (rawIntPart === "-") return "-0"
  return rawIntPart
}

function normalizeUnitSuffix(rawUnit: string) {
  if (rawUnit === "R" || rawUnit === "r") {
    return "Ω"
  }

  if (/^milliohms?$/i.test(rawUnit)) {
    return "mΩ"
  }

  const ohmMatch = rawUnit.match(/^([fpnuµμmkKMGT])?(?:ohms?|Ohms?|OHMS?)$/)
  if (ohmMatch) {
    return `${ohmMatch[1] ?? ""}Ω`
  }

  // Only unambiguous sub-milli prefixes allow lowercase `f` as Farad (`0.1uf`, `10nf`, `22pf`).
  // Lowercase `mf` is rejected because legacy `mfd`/`mf` meant microfarad while SI `mF` is millifarad.
  const faradMatch = rawUnit.match(/^([pnuµμ])f$/)
  if (faradMatch) {
    return `${faradMatch[1]}F`
  }

  const henryMatch = rawUnit.match(/^([fpnuµμmkKMGT])?h$/)
  if (henryMatch) {
    return `${henryMatch[1] ?? ""}H`
  }

  const voltMatch = rawUnit.match(/^([fpnuµμmkKMGT])?v$/)
  if (voltMatch) {
    return `${voltMatch[1] ?? ""}V`
  }

  const ampMatch = rawUnit.match(/^([fpnuµμmkKMGT])?a$/)
  if (ampMatch) {
    return `${ampMatch[1] ?? ""}A`
  }

  // Reject lowercase `mhz` (ambiguous milli vs mega); uppercase `M` (`Mhz`) and other SI prefixes are unambiguous.
  const hertzMatch = rawUnit.match(/^([fpnuµμkKMGT])?[hH][zZ]$/)
  if (hertzMatch) {
    return `${hertzMatch[1] ?? ""}Hz`
  }

  return rawUnit
}

function parseMantissaOrNull(numericLiteral: string) {
  if (!STRICT_NUMERIC_LITERAL_RE.test(numericLiteral)) return null
  const numericValue = Number(numericLiteral)
  if (!Number.isFinite(numericValue)) return null
  if (numericValue === 0 && !ZERO_NUMERIC_LITERAL_RE.test(numericLiteral)) {
    return null
  }
  return numericValue
}

function resolveNormalizedSiUnitInput(trimmedInput: string) {
  const spiceMegMatch = trimmedInput.match(SPICE_MEG_RE)
  if (spiceMegMatch) {
    const mantissaText = spiceMegMatch[1]!
    const mantissaValue = parseMantissaOrNull(mantissaText)
    if (mantissaValue === null) return null
    const rawSuffix = spiceMegMatch[2]
    const canonicalSuffix = rawSuffix
      ? SPICE_MEG_SUFFIX_TO_CANONICAL[
          rawSuffix.toLowerCase() as SpiceMegUnitSuffix
        ]
      : ""
    return {
      normalizedInput: `${mantissaText}M${canonicalSuffix}`,
      mantissaValue,
    }
  }

  const unityRadixMatch = trimmedInput.match(RKM_UNITY_RADIX_RE)
  if (unityRadixMatch) {
    const intPart = normalizeRkmIntegerPart(unityRadixMatch[1]!)
    const radixCharacter = unityRadixMatch[2] as UnityRadixCharacter
    const canonicalUnit = UNITY_RADIX_TO_BASE_UNIT[radixCharacter]
    const fracPart = unityRadixMatch[3]!
    const mantissaText = `${intPart}.${fracPart}`
    const mantissaValue = parseMantissaOrNull(mantissaText)
    if (mantissaValue === null) return null
    return {
      normalizedInput: `${mantissaText}${canonicalUnit}`,
      mantissaValue,
    }
  }

  const rkmPrefixMatch = trimmedInput.match(RKM_SI_PREFIX_RE)
  if (rkmPrefixMatch) {
    const intPart = normalizeRkmIntegerPart(rkmPrefixMatch[1]!)
    const prefix = rkmPrefixMatch[2]!
    const fracPart = rkmPrefixMatch[3]!
    const rawTrailingUnit = rkmPrefixMatch[4]
    if (
      rawTrailingUnit &&
      /^hz$/i.test(rawTrailingUnit) &&
      prefix === "m" &&
      rawTrailingUnit !== "Hz"
    ) {
      return null
    }
    const canonicalTrailingUnit = rawTrailingUnit
      ? normalizeUnitSuffix(rawTrailingUnit)
      : ""
    const mantissaText = `${intPart}.${fracPart}`
    const mantissaValue = parseMantissaOrNull(mantissaText)
    if (mantissaValue === null) return null
    return {
      normalizedInput: `${mantissaText}${prefix}${canonicalTrailingUnit}`,
      mantissaValue,
    }
  }

  const standardMatch = trimmedInput.match(STANDARD_VALUE_WITH_UNIT_RE)
  if (!standardMatch) return null
  const mantissaText = standardMatch[1]!
  const rawUnit = standardMatch[2]!
  const mantissaValue = parseMantissaOrNull(mantissaText)
  if (mantissaValue === null) return null
  const normalizedUnit = normalizeUnitSuffix(rawUnit)
  return {
    normalizedInput: `${mantissaText}${normalizedUnit}`,
    mantissaValue,
  }
}

/**
 * Parses an SI, IEC 60062 RKM (e.g. `4k7`, `2u2`, `1R5`, `R47`), or SPICE `meg`
 * electrical quantity into its base SI unit (`Ω`, `F`, `H`, `V`, `A`, `Hz`),
 * returning `null` if the input is malformed, non-finite, or carries an incompatible unit.
 */
export function parseElectricalSiValue(
  rawInput: string | number,
  expectedUnit: ElectricalUnit,
  options?: { precision?: number },
): number | null {
  let parsedValue: number | null = null

  if (typeof rawInput === "number") {
    if (!Number.isFinite(rawInput)) return null
    parsedValue = rawInput
  } else {
    // NFKC normalizes U+2126 OHM SIGN (Ω) -> U+03A9 (Ω) and U+00B5 (µ) -> U+03BC (μ).
    const trimmed = rawInput.normalize("NFKC").trim()
    if (trimmed === "") return null

    if (STRICT_NUMERIC_LITERAL_RE.test(trimmed)) {
      parsedValue = parseMantissaOrNull(trimmed)
    } else {
      const resolved = resolveNormalizedSiUnitInput(trimmed)
      if (resolved === null) return null

      try {
        const delegated = parseAndConvertSiUnit(
          resolved.normalizedInput,
          expectedUnit,
        )
        if (
          typeof delegated.value === "number" &&
          Number.isFinite(delegated.value) &&
          (delegated.unitOfValue === expectedUnit ||
            delegated.unitOfValue === null)
        ) {
          if (delegated.value === 0 && resolved.mantissaValue !== 0) {
            return null
          }
          parsedValue = delegated.value
        }
      } catch {
        return null
      }
    }
  }

  if (parsedValue === null) return null

  if (options?.precision !== undefined) {
    return Number.parseFloat(parsedValue.toPrecision(options.precision))
  }

  return parsedValue
}

export function createElectricalSiZodSchema(params: {
  expectedUnit: ElectricalUnit
  propName: string
  precision?: number
}) {
  const { expectedUnit, propName, precision } = params
  const examples = UNIT_EXAMPLE_BY_UNIT[expectedUnit]

  return z.union([z.string(), z.number()]).transform((rawInput, ctx) => {
    const parsed = parseElectricalSiValue(rawInput, expectedUnit, { precision })
    if (parsed !== null) {
      return parsed
    }

    const formattedInput =
      typeof rawInput === "string" ? `"${rawInput}"` : String(rawInput)
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `Invalid ${propName} ${formattedInput}; expected a valid ${expectedUnit} value such as ${examples}`,
    })
    return z.NEVER
  })
}
