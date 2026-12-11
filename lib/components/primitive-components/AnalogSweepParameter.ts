import type { SimulationParameterSweep } from "circuit-json"
import { PrimitiveComponent } from "../base-components/PrimitiveComponent"
import { AnalogSweepParameter_doInitialSimulationRender } from "./AnalogSweepParameter_doInitialSimulationRender"
import { extendedAnalogSweepParameterProps } from "./analog-sweep-parameter-props"

type SimulationParameterSweepId =
  SimulationParameterSweep["simulation_parameter_sweep_id"]

export class AnalogSweepParameter extends PrimitiveComponent<
  typeof extendedAnalogSweepParameterProps
> {
  simulation_parameter_sweep_id: SimulationParameterSweepId | null = null

  get config() {
    return {
      componentName: "AnalogSweepParameter",
      zodProps: extendedAnalogSweepParameterProps,
    }
  }

  doInitialSimulationRender(): void {
    AnalogSweepParameter_doInitialSimulationRender(this)
  }
}
