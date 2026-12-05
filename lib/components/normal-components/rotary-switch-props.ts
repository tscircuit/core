import {
  type CommonComponentProps,
  type Connections,
  type PinLabelsProp,
  type SchematicPinLabel,
  type SchematicPinStyle,
  type SchematicPortArrangement,
  type SpiceModelElement,
  commonComponentProps,
  noConnectProp,
  pinLabelsProp,
  schematicPortArrangement as schematicPinArrangement,
  schematicPinStyle,
} from "@tscircuit/props"
import { distance, frequency, ms } from "circuit-json"
import { z } from "zod"

const rotaryConnectionTarget = z
  .string()
  .or(z.array(z.string()).readonly())
  .or(z.array(z.string()))

const rotarySpiceModelElement = z.custom<SpiceModelElement>(
  (element) =>
    Boolean(element) &&
    typeof element === "object" &&
    "type" in element &&
    "props" in element,
)

export interface RotarySwitchProps<
  PinLabel extends SchematicPinLabel = SchematicPinLabel,
> extends CommonComponentProps<PinLabel> {
  poles?: number
  positions: number
  pinLabels?: PinLabelsProp<SchematicPinLabel, PinLabel>
  showPinAliases?: boolean
  pcbPinLabels?: Record<string, string>
  noConnect?: readonly SchematicPinLabel[] | SchematicPinLabel[]
  connections?: Connections<PinLabel>
  schPinArrangement?: SchematicPortArrangement
  schPortArrangement?: SchematicPortArrangement
  schPinStyle?: SchematicPinStyle
  schWidth?: number | string
  schHeight?: number | string
  simPosition?: number
  simSwitchFrequency?: number | string
  simCloseAt?: number | string
  simOpenAt?: number | string
  simStartClosed?: boolean
  simStartOpen?: boolean
  spiceModel?: SpiceModelElement
}

export const rotarySwitchProps = commonComponentProps
  .extend({
    poles: z.number().int().min(1).optional().default(1),
    positions: z.number().int().min(2),
    pinLabels: pinLabelsProp.optional(),
    showPinAliases: z.boolean().optional(),
    pcbPinLabels: z.record(z.string(), z.string()).optional(),
    noConnect: noConnectProp.optional(),
    connections: z
      .custom<Connections>()
      .pipe(z.record(z.string(), rotaryConnectionTarget))
      .optional(),
    schPinArrangement: schematicPinArrangement.optional(),
    schPortArrangement: schematicPinArrangement.optional(),
    schPinStyle: schematicPinStyle.optional(),
    schWidth: distance.optional(),
    schHeight: distance.optional(),
    simPosition: z.number().int().min(1).optional(),
    simSwitchFrequency: frequency.optional(),
    simCloseAt: ms.optional(),
    simOpenAt: ms.optional(),
    simStartClosed: z.boolean().optional(),
    simStartOpen: z.boolean().optional(),
    spiceModel: rotarySpiceModelElement.optional(),
  })
  .superRefine((props, ctx) => {
    if (
      props.simPosition !== undefined &&
      props.simPosition > props.positions
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["simPosition"],
        message: "simPosition must not exceed positions",
      })
    }
  })
