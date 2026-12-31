import { resolvePassiveFootprintDefinition } from "@tscircuit/footprinter"
import { capacitorProps, resolveManufacturerPartNumber } from "@tscircuit/props"
import type { SourceSimpleCapacitorInput } from "circuit-json"
import { formatSiUnit, parseAndConvertSiUnit } from "format-si-unit"
import {
  type BaseSymbolName,
  FTYPE,
  type PolarizedPassivePorts,
} from "lib/utils/constants"
import { symbols } from "schematic-symbols"
import { NormalComponent } from "../base-components/NormalComponent/NormalComponent"
import { parseFootprinterDefinition } from "lib/utils/footprints/parse-footprinter-definition"
import { resolveTwoTerminalPinMapping } from "lib/utils/footprints/resolve-two-terminal-pin-mapping"
import { Trace } from "../primitive-components/Trace/Trace"
import { z } from "zod"
import { Capacitor_getAutomaticMaxDecouplingTraceLength } from "./Capacitor_getAutomaticMaxDecouplingTraceLength"

const NUMERIC_LITERAL_PATTERN =
  /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/
const RKM_UNITY_FARAD_PATTERN = /^([+-]?\d*)[fF](\d+)$/
const RKM_SI_PREFIX_FARAD_PATTERN =
  /^([+-]?\d*)([fpnuµμmkKMGT])(\d+)\s*([fF])?$/
const SPICE_MEG_FARAD_PATTERN =
  /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*meg([fF])?$/i
const LOWERCASE_FARAD_SUFFIX_PATTERN =
  /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?(?:\s+|\s*[fpnuµμmkKMGT]))f$/
const VALID_CAPACITANCE_UNIT_PATTERN = /^(?:[fpnuµμmkKMGT]?F|[fpnuµμmkKMGT])$/

const normalizeRkmIntPart = (rawInt: string) =>
  rawInt === "" || rawInt === "+" ? "0" : rawInt === "-" ? "-0" : rawInt

const parseCapacitanceValue = (rawCapacitance: unknown): number | null => {
  if (typeof rawCapacitance === "number") {
    return Number.isFinite(rawCapacitance) && rawCapacitance > 0
      ? rawCapacitance
      : null
  }
  if (typeof rawCapacitance !== "string") return null

  const trimmed = rawCapacitance.trim()
  if (trimmed === "") return null

  let normalized = trimmed
  const spiceMatch = trimmed.match(SPICE_MEG_FARAD_PATTERN)
  const unityFaradMatch = spiceMatch
    ? null
    : trimmed.match(RKM_UNITY_FARAD_PATTERN)
  const rkmPrefixMatch =
    spiceMatch || unityFaradMatch
      ? null
      : trimmed.match(RKM_SI_PREFIX_FARAD_PATTERN)
  const lowercaseFaradMatch =
    spiceMatch || unityFaradMatch || rkmPrefixMatch
      ? null
      : trimmed.match(LOWERCASE_FARAD_SUFFIX_PATTERN)

  if (spiceMatch) {
    normalized = `${spiceMatch[1]}M${spiceMatch[2] ? "F" : ""}`
  } else if (unityFaradMatch) {
    normalized = `${normalizeRkmIntPart(unityFaradMatch[1]!)}.${unityFaradMatch[2]}F`
  } else if (rkmPrefixMatch) {
    const trailingUnit = rkmPrefixMatch[4] ? "F" : ""
    normalized = `${normalizeRkmIntPart(rkmPrefixMatch[1]!)}.${rkmPrefixMatch[3]}${rkmPrefixMatch[2]}${trailingUnit}`
  } else if (lowercaseFaradMatch) {
    normalized = `${lowercaseFaradMatch[1]}F`
  }

  if (NUMERIC_LITERAL_PATTERN.test(normalized)) {
    const numericFarads = Number(normalized)
    return Number.isFinite(numericFarads) && numericFarads > 0
      ? numericFarads
      : null
  }

  const unitSuffix = normalized.match(/[^\d\s]+$/)?.[0]
  if (!unitSuffix || !VALID_CAPACITANCE_UNIT_PATTERN.test(unitSuffix)) {
    return null
  }
  const numberPart = normalized.slice(0, -unitSuffix.length).trim()
  if (!NUMERIC_LITERAL_PATTERN.test(numberPart)) return null

  try {
    const parsed = parseAndConvertSiUnit(normalized, "F")
    if (
      (parsed.unitOfValue === "F" || parsed.unitOfValue === null) &&
      typeof parsed.value === "number" &&
      Number.isFinite(parsed.value) &&
      parsed.value > 0
    ) {
      return parsed.value
    }
  } catch {
    return null
  }

  return null
}

const validatedCapacitanceProp = z
  .union([z.string(), z.number()])
  .transform((rawCapacitance, ctx) => {
    const farads = parseCapacitanceValue(rawCapacitance)
    if (farads !== null) {
      // Match circuit-json's capacitance schema normalization to eliminate
      // IEEE-754 artifacts from SI prefix multiplication (e.g. 100 * 1e-6).
      return Number.parseFloat(farads.toPrecision(12))
    }
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `Invalid capacitance "${rawCapacitance}". Expected a positive number or Farad value (e.g. "10uF", "100nF")`,
    })
    return z.NEVER
  })

const validatedCapacitorProps = capacitorProps.extend({
  capacitance: validatedCapacitanceProp,
})

export class Capacitor extends NormalComponent<
  typeof capacitorProps,
  PolarizedPassivePorts
> {
  _adjustSilkscreenTextAutomatically = true
  resolveFootprint() {
    const footprint = super.resolveFootprint()
    return typeof footprint === "string"
      ? this.getFootprinterString()
      : footprint
  }

  getFootprinterString(): string | null {
    // Read the authored definition directly: the base CAD getter calls resolveFootprint.
    const footprint = super.resolveFootprint()
    if (typeof footprint !== "string") return null
    const parsed = parseFootprinterDefinition(footprint)
    if (!parsed) return footprint
    const { definition, parameters } = parsed
    const terminals = resolveTwoTerminalPinMapping({
      name: this.name ?? "Capacitor",
      pinLabels: this._resolvePinLabels(),
      explicitPositive: parameters.positivepin,
      explicitNegative: parameters.negativepin,
      positiveOption: "positivepin",
      negativeOption: "negativepin",
    })
    const polarized = this._parsedProps.polarized
    if (
      polarized &&
      (parameters.nonpolarized ||
        parameters.polarized === false ||
        parameters.polarized === "false")
    ) {
      throw new Error(
        `${this.name} is polarized but its footprint explicitly disables polarity.`,
      )
    }
    let resolved = resolvePassiveFootprintDefinition(definition, {
      defaultFamily: "cap",
    })
    if (
      parameters.polarized === undefined &&
      parameters.nonpolarized === undefined
    ) {
      resolved += polarized ? "_polarized" : "_nonpolarized"
    }
    if (terminals.hasPolarityLabels) {
      if (parameters.positivepin === undefined)
        resolved += `_positivepin${terminals.positivePin}`
      if (parameters.negativepin === undefined)
        resolved += `_negativepin${terminals.negativePin}`
    }
    return resolved
  }

  get config() {
    const baseSymbolName = this.props.symbolName ?? "capacitor"
    const compactSize =
      this.props.schSize === "sm" || this.props.schSize === "xs"
        ? this.props.schSize
        : undefined
    const compactSymbolName =
      compactSize && baseSymbolName === "capacitor"
        ? (`capacitor_${compactSize}` as BaseSymbolName)
        : undefined
    const schematicSymbolName =
      compactSymbolName && `${compactSymbolName}_right` in symbols
        ? compactSymbolName
        : (baseSymbolName as BaseSymbolName)

    return {
      componentName: "Capacitor",
      schematicSymbolName: this.props.polarized
        ? "capacitor_polarized"
        : schematicSymbolName,
      zodProps: validatedCapacitorProps,
      sourceFtype: FTYPE.simple_capacitor,
    }
  }

  initPorts() {
    // Keep electrical polarity aliases aligned with footprint terminal options.
    if (typeof this.props.footprint === "string") {
      const parsed = parseFootprinterDefinition(this.props.footprint)
      const { positivePin, negativePin } = parsed
        ? resolveTwoTerminalPinMapping({
            name: this.name,
            pinLabels: this._resolvePinLabels(),
            explicitPositive: parsed.parameters.positivepin,
            explicitNegative: parsed.parameters.negativepin,
            positiveOption: "positivepin",
            negativeOption: "negativepin",
          })
        : { positivePin: 1, negativePin: 2 }
      super.initPorts({
        implicitPinLabels:
          positivePin !== 1
            ? {
                [`pin${positivePin}`]: ["anode", "pos"],
                [`pin${negativePin}`]: ["cathode", "neg"],
              }
            : undefined,
        additionalAliases: {
          [`pin${positivePin}`]: ["anode", "pos"],
          [`pin${negativePin}`]: ["cathode", "neg"],
        },
      })
    } else {
      super.initPorts()
    }
  }

  _getSchematicSymbolDisplayValue(): string | undefined {
    const capacitance = this._parsedProps.capacitance
    if (typeof capacitance !== "number" || !Number.isFinite(capacitance)) {
      return undefined
    }

    const inputCapacitance = this.props.capacitance
    const capacitanceDisplay =
      typeof inputCapacitance === "string"
        ? inputCapacitance
        : `${formatSiUnit(capacitance)}F`

    if (
      this._parsedProps.schShowRatings &&
      this._parsedProps.maxVoltageRating
    ) {
      return `${capacitanceDisplay}/${formatSiUnit(this._parsedProps.maxVoltageRating)}V`
    }
    return capacitanceDisplay
  }

  doInitialCreateNetsFromProps() {
    this._createNetsFromProps([
      this.props.decouplingFor,
      this.props.decouplingTo,
      ...this._getNetsFromConnectionsProp(),
    ])
  }

  doInitialCreateTracesFromProps() {
    if (this.props.decouplingFor && this.props.decouplingTo) {
      this.add(
        new Trace({
          from: `${this.getSubcircuitSelector()} > port.1`,
          to: this.props.decouplingFor,
        }),
      )
      this.add(
        new Trace({
          from: `${this.getSubcircuitSelector()} > port.2`,
          to: this.props.decouplingTo,
        }),
      )
    }
    this._createTracesFromConnectionsProp()
  }

  doInitialSourceRender() {
    const { db } = this.root!
    const { _parsedProps: props } = this
    const source_component = db.source_component.insert({
      ftype: "simple_capacitor",
      name: this.name,
      manufacturer_part_number: resolveManufacturerPartNumber(props),
      supplier_part_numbers: props.supplierPartNumbers,
      capacitance: props.capacitance,
      max_voltage_rating: props.maxVoltageRating,
      max_decoupling_trace_length:
        props.maxDecouplingTraceLength ??
        Capacitor_getAutomaticMaxDecouplingTraceLength(this),
      display_capacitance: this._getSchematicSymbolDisplayValue(),
      are_pins_interchangeable: !props.polarized,
      display_name: props.displayName,
    } as SourceSimpleCapacitorInput)

    this.source_component_id = source_component.source_component_id
  }
}
