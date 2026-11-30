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
const INDUCTANCE_UNIT_PATTERN =
  /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*([fpnuµμmkKMGT]?[hH]?)$/

const validatedInductanceProp = z
  .union([z.string(), z.number()])
  .transform((v, ctx) => {
    if (typeof v === "number") {
      if (Number.isFinite(v) && v > 0) {
        return v
      }
    } else {
      const trimmed = v.trim()
      if (NUMERIC_LITERAL_PATTERN.test(trimmed)) {
        const parsed = inductorProps.shape.inductance.safeParse(trimmed)
        if (parsed.success && Number.isFinite(parsed.data) && parsed.data > 0) {
          return parsed.data
        }
      } else {
        const match = trimmed.match(INDUCTANCE_UNIT_PATTERN)
        if (match) {
          const normalizedUnit = match[2]!.endsWith("h")
            ? `${match[2]!.slice(0, -1)}H`
            : match[2]!
          const parsed = inductorProps.shape.inductance.safeParse(
            `${match[1]}${normalizedUnit}`,
          )
          if (
            parsed.success &&
            Number.isFinite(parsed.data) &&
            parsed.data > 0
          ) {
            return parsed.data
          }
        }
      }
    }

    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `Invalid inductance "${v}". Expected a positive number or Henry value (e.g. "10uH", "100nH")`,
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
