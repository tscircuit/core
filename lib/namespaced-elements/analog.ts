import type {
  AnalogAcSweepSimulationProps,
  AnalogDcOperatingPointSimulationProps,
  AnalogDcSweepSimulationProps,
  AnalogTransientSimulationProps,
} from "@tscircuit/props"
import type { ExtendedAnalogSweepParameterProps } from "lib/components/primitive-components/analog-sweep-parameter-props"
import { createNamespacedElement } from "./create-namespaced-element"

export const analog = {
  transientsimulation: createNamespacedElement<AnalogTransientSimulationProps>(
    "analogtransientsimulation",
  ),
  dcoperatingpointsimulation:
    createNamespacedElement<AnalogDcOperatingPointSimulationProps>(
      "analogdcoperatingpointsimulation",
    ),
  dcsweepsimulation: createNamespacedElement<AnalogDcSweepSimulationProps>(
    "analogdcsweepsimulation",
  ),
  acsweepsimulation: createNamespacedElement<AnalogAcSweepSimulationProps>(
    "analogacsweepsimulation",
  ),
  sweepparameter: createNamespacedElement<ExtendedAnalogSweepParameterProps>(
    "analogsweepparameter",
  ),
} as const
