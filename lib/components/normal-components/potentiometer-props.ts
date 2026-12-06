import {
  type PotentiometerProps as BasePotentiometerProps,
  potentiometerProps as basePotentiometerProps,
} from "@tscircuit/props"
import { z } from "zod"

export type PotentiometerTaper = "linear" | "log" | "antilog"

export interface ExtendedPotentiometerProps<PinLabel extends string = string>
  extends BasePotentiometerProps<PinLabel> {
  simWiperPosition?: number
  taper?: PotentiometerTaper
}

export const extendedPotentiometerProps = basePotentiometerProps.extend({
  simWiperPosition: z.number().min(0).max(1).optional(),
  taper: z.enum(["linear", "log", "antilog"]).optional(),
})
