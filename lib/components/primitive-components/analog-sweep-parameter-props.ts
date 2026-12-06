import {
  type AnalogCapacitanceSweepParameterProps,
  type AnalogCurrentSweepParameterProps,
  type AnalogInductanceSweepParameterProps,
  type AnalogResistanceSweepParameterProps,
  type AnalogVoltageSweepParameterProps,
  analogCapacitanceSweepParameterProps,
  analogCurrentSweepParameterProps,
  analogInductanceSweepParameterProps,
  analogResistanceSweepParameterProps,
  analogVoltageSweepParameterProps,
} from "@tscircuit/props"
import { z } from "zod"

export interface AnalogSwitchPositionSweepParameterProps {
  name?: string
  values?: number[]
  start?: number
  stop?: number
  step?: number
  parameterType: "position"
  switchRef: string
}

export const analogSwitchPositionSweepParameterProps = z
  .object({
    name: z.string().optional(),
    values: z.array(z.number().int().min(1)).min(1).optional(),
    start: z.number().int().min(1).optional(),
    stop: z.number().int().min(1).optional(),
    step: z.number().int().optional(),
    parameterType: z.literal("position"),
    switchRef: z.string().min(1),
  })
  .strict()

export type ExtendedAnalogSweepParameterProps =
  | AnalogResistanceSweepParameterProps
  | AnalogCapacitanceSweepParameterProps
  | AnalogInductanceSweepParameterProps
  | AnalogVoltageSweepParameterProps
  | AnalogCurrentSweepParameterProps
  | AnalogSwitchPositionSweepParameterProps

export const extendedAnalogSweepParameterProps = z
  .discriminatedUnion("parameterType", [
    analogResistanceSweepParameterProps,
    analogCapacitanceSweepParameterProps,
    analogInductanceSweepParameterProps,
    analogVoltageSweepParameterProps,
    analogCurrentSweepParameterProps,
    analogSwitchPositionSweepParameterProps,
  ])
  .superRefine((sweepCoordinates, context) => {
    const hasExplicitSweepCoordinates = sweepCoordinates.values !== undefined
    const rangeCoordinateCount = [
      sweepCoordinates.start,
      sweepCoordinates.stop,
      sweepCoordinates.step,
    ].filter((rangeCoordinate) => rangeCoordinate !== undefined).length
    const hasRangeCoordinates = rangeCoordinateCount > 0

    if (hasExplicitSweepCoordinates === hasRangeCoordinates) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Provide either values or start/stop/step",
      })
      return
    }

    if (rangeCoordinateCount !== 0 && rangeCoordinateCount !== 3) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "start, stop, and step must be provided together",
      })
      return
    }

    if (sweepCoordinates.step === 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["step"],
        message: "step must be nonzero",
      })
    }

    if (
      sweepCoordinates.start !== undefined &&
      sweepCoordinates.stop !== undefined &&
      sweepCoordinates.step !== undefined &&
      Math.sign(sweepCoordinates.stop - sweepCoordinates.start) !==
        Math.sign(sweepCoordinates.step)
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["step"],
        message: "step must move from start toward stop",
      })
    }
  })
