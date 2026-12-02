import { inductorProps, resolveManufacturerPartNumber } from "@tscircuit/props"
import type { SourceSimpleInductor } from "circuit-json"
import { formatSiUnit, parseAndConvertSiUnit } from "format-si-unit"
import {
  type BaseSymbolName,
  FTYPE,
  type PassivePorts,
} from "lib/utils/constants"
import { z } from "zod"
import { NormalComponent } from "../base-components/NormalComponent/NormalComponent"
import { Port } from "../primitive-components/Port"

const NUMERIC_LITERAL_PATTERN =
  /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/
const RKM_UNITY_HENRY_PATTERN = /^([+-]?\d*)[hH](\d+)$/
const RKM_SI_PREFIX_HENRY_PATTERN =
  /^([+-]?\d*)([fpnuµμmkKMGT])(\d+)\s*([hH])?$/
const SPICE_MEG_HENRY_PATTERN =
  /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*meg([hH])?$/i
const LOWERCASE_HENRY_SUFFIX_PATTERN =
  /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?\s*[fpnuµμmkKMGT]?)h$/

const validatedInductanceProp = z
  .union([z.string(), z.number()])
  .transform((rawInductance, ctx) => {
    let henries: number | null = null

    if (typeof rawInductance === "number") {
      if (Number.isFinite(rawInductance) && rawInductance > 0) {
        henries = rawInductance
      }
    } else {
      const trimmed = rawInductance.trim()
      if (trimmed !== "") {
        let normalized = trimmed
        const spiceMatch = trimmed.match(SPICE_MEG_HENRY_PATTERN)
        const unityHenryMatch = spiceMatch
          ? null
          : trimmed.match(RKM_UNITY_HENRY_PATTERN)
        const rkmPrefixMatch =
          spiceMatch || unityHenryMatch
            ? null
            : trimmed.match(RKM_SI_PREFIX_HENRY_PATTERN)
        const lowercaseHenryMatch =
          spiceMatch || unityHenryMatch || rkmPrefixMatch
            ? null
            : trimmed.match(LOWERCASE_HENRY_SUFFIX_PATTERN)

        if (spiceMatch) {
          normalized = `${spiceMatch[1]}M${spiceMatch[2] ? "H" : ""}`
        } else if (unityHenryMatch) {
          const rawInt = unityHenryMatch[1]!
          const intPart =
            rawInt === "" || rawInt === "+"
              ? "0"
              : rawInt === "-"
                ? "-0"
                : rawInt
          normalized = `${intPart}.${unityHenryMatch[2]}H`
        } else if (rkmPrefixMatch) {
          const rawInt = rkmPrefixMatch[1]!
          const intPart =
            rawInt === "" || rawInt === "+"
              ? "0"
              : rawInt === "-"
                ? "-0"
                : rawInt
          const trailingUnit = rkmPrefixMatch[4] ? "H" : ""
          normalized = `${intPart}.${rkmPrefixMatch[3]}${rkmPrefixMatch[2]}${trailingUnit}`
        } else if (lowercaseHenryMatch) {
          normalized = `${lowercaseHenryMatch[1]}H`
        }

        if (NUMERIC_LITERAL_PATTERN.test(normalized)) {
          const numericHenries = Number(normalized)
          if (Number.isFinite(numericHenries) && numericHenries > 0) {
            henries = numericHenries
          }
        } else {
          const unitSuffix = normalized.match(/[^\d\s]+$/)?.[0]
          if (unitSuffix) {
            const numberPart = normalized.slice(0, -unitSuffix.length).trim()
            if (NUMERIC_LITERAL_PATTERN.test(numberPart)) {
              try {
                const parsed = parseAndConvertSiUnit(normalized, "H")
                if (
                  (parsed.unitOfValue === "H" || parsed.unitOfValue === null) &&
                  typeof parsed.value === "number" &&
                  Number.isFinite(parsed.value) &&
                  parsed.value > 0
                ) {
                  henries = parsed.value
                }
              } catch {
                henries = null
              }
            }
          }
        }
      }
    }

    if (henries !== null) {
      return henries
    }

    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `Invalid inductance "${rawInductance}". Expected a positive number or Henry value (e.g. "10uH", "100nH")`,
    })
    return z.NEVER
  })

const validatedInductorProps = inductorProps.extend({
  inductance: validatedInductanceProp,
})

export class Inductor extends NormalComponent<
  typeof inductorProps,
  PassivePorts
> {
  _adjustSilkscreenTextAutomatically = true

  get config() {
    return {
      componentName: "Inductor",
      schematicSymbolName: (this.props.symbolName ??
        ("inductor" as BaseSymbolName)) as BaseSymbolName,
      zodProps: validatedInductorProps,
      sourceFtype: FTYPE.simple_inductor,
    }
  }

  _getSchematicSymbolDisplayValue(): string | undefined {
    const inductance = this._parsedProps.inductance
    if (typeof inductance !== "number" || !Number.isFinite(inductance)) {
      return undefined
    }
    return `${formatSiUnit(inductance)}H`
  }

  initPorts() {
    super.initPorts({
      additionalAliases: {
        pin1: ["anode", "pos", "left"],
        pin2: ["cathode", "neg", "right"],
      },
    })
  }

  doInitialSourceRender() {
    const { db } = this.root!
    const { _parsedProps: props } = this
    const source_component = db.source_component.insert({
      name: this.name,
      ftype: FTYPE.simple_inductor,
      inductance: props.inductance,
      max_current_rating:
        props.maxCurrentRating === undefined
          ? undefined
          : parseAndConvertSiUnit(props.maxCurrentRating, "A").value,
      display_inductance: this._getSchematicSymbolDisplayValue(),
      supplier_part_numbers: props.supplierPartNumbers,
      manufacturer_part_number: resolveManufacturerPartNumber(props),
      are_pins_interchangeable: true,
      display_name: props.displayName,
    } as Omit<SourceSimpleInductor, "source_component_id" | "type">)
    this.source_component_id = source_component.source_component_id
  }
}
