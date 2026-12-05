import { cju } from "@tscircuit/circuit-json-util"
import type {
  AnyCircuitElement,
  SimulationParameterSweep,
  SimulationSwitch,
  SourceComponentBase,
} from "circuit-json"

type SourceComponentId = SourceComponentBase["source_component_id"]

export interface PositionParameterSweepRecord {
  type: "simulation_parameter_sweep"
  simulation_parameter_sweep_id: SimulationParameterSweep["simulation_parameter_sweep_id"]
  simulation_experiment_id: SimulationParameterSweep["simulation_experiment_id"]
  parameter_type: "position"
  switch_source_component_id: SourceComponentId
  parameter_values: number[]
}

export type ExtendedParameterSweepRecord =
  | SimulationParameterSweep
  | PositionParameterSweepRecord

type RotarySimulationSwitchRecord = SimulationSwitch & {
  selected_position?: number
}

export function tryApplyPositionParameterSweepCoordinate(options: {
  sweptCircuitJson: AnyCircuitElement[]
  sweepRecord: ExtendedParameterSweepRecord
  selectedPosition: number
}): boolean {
  const { sweptCircuitJson, sweepRecord, selectedPosition } = options
  if (sweepRecord.parameter_type !== "position") return false

  const db = cju(sweptCircuitJson)
  const switchTarget = db.source_component.get(
    sweepRecord.switch_source_component_id,
  )
  if (!switchTarget) {
    throw new Error(
      `Parameter sweep target ${sweepRecord.switch_source_component_id} was not found`,
    )
  }

  const existingSimSwitch: RotarySimulationSwitchRecord | null =
    db.simulation_switch.getWhere({
      source_component_id: sweepRecord.switch_source_component_id,
    })
  if (existingSimSwitch) {
    existingSimSwitch.selected_position = selectedPosition
  } else {
    const insertedSimSwitch = db.simulation_switch.insert({
      source_component_id: sweepRecord.switch_source_component_id,
    })
    Object.assign(insertedSimSwitch, {
      selected_position: selectedPosition,
    })
  }
  return true
}
