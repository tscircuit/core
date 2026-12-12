import {
  voltageSourceProps,
  resolveManufacturerPartNumber,
} from "@tscircuit/props"
import type { SimulationVoltageSource } from "circuit-json"
import { formatSiUnit } from "format-si-unit"
import { type BaseSymbolName, type Ftype } from "lib/utils/constants"
import { createElectricalSiZodSchema } from "lib/utils/si-unit-parser"
import { NormalComponent } from "../base-components/NormalComponent/NormalComponent"

const voltageSourceZodProps = voltageSourceProps.extend({
  voltage: createElectricalSiZodSchema({
    expectedUnit: "V",
    propName: "voltage",
  }).optional(),
  frequency: createElectricalSiZodSchema({
    expectedUnit: "Hz",
    propName: "frequency",
  }).optional(),
  peakToPeakVoltage: createElectricalSiZodSchema({
    expectedUnit: "V",
    propName: "peakToPeakVoltage",
  }).optional(),
  acMagnitude: createElectricalSiZodSchema({
    expectedUnit: "V",
    propName: "acMagnitude",
  }).optional(),
})

import type { RenderPhase } from "lib/components/base-components/Renderable"

export type WaveShape = "sinewave" | "square" | "triangle" | "sawtooth"

type SimulationVoltageSourceId =
  SimulationVoltageSource["simulation_voltage_source_id"]

export class VoltageSource extends NormalComponent<
  typeof voltageSourceProps,
  "terminal1" | "terminal2"
> {
  simulation_voltage_source_id: SimulationVoltageSourceId | null = null

  get config() {
    const isSquare = this.props.waveShape === "square"
    return {
      componentName: "VoltageSource",
      schematicSymbolName: (isSquare
        ? "square_wave"
        : "ac_voltmeter") as BaseSymbolName,
      zodProps: voltageSourceZodProps,
      sourceFtype: "simple_voltage_source" as Ftype,
    }
  }

  runRenderPhaseForChildren(phase: RenderPhase): void {
    if (phase.startsWith("Pcb")) {
      return
    }
    for (const child of this.children) {
      child.runRenderPhaseForChildren(phase)
      child.runRenderPhase(phase)
    }
  }

  doInitialPcbComponentRender() {
    const hasExplicitPcbPosition = this._hasUserDefinedPcbPosition()
    if (!this._parsedProps.footprint) {
      if (!hasExplicitPcbPosition) return
      throw new Error(
        "VoltageSource requires a footprint when pcbX/pcbY or pcb edge position props are used",
      )
    }
    super.doInitialPcbComponentRender()
  }

  initPorts() {
    super.initPorts({
      additionalAliases: {
        pin1: ["terminal1"],
        pin2: ["terminal2"],
      },
    })
  }

  _getSchematicSymbolDisplayValue(): string | undefined {
    const { voltage, frequency } = this._parsedProps
    const parts: string[] = []

    if (voltage !== undefined) {
      parts.push(`${formatSiUnit(voltage)}V`)
    }

    if (frequency !== undefined) {
      parts.push(`${formatSiUnit(frequency)}Hz`)
    }

    return parts.length > 0 ? parts.join(" ") : undefined
  }

  doInitialSourceRender() {
    const { db } = this.root!
    const { _parsedProps: props } = this
    const source_component = db.source_component.insert({
      ftype: "simple_voltage_source",
      name: this.name,
      voltage: props.voltage,
      frequency: props.frequency,
      peak_to_peak_voltage: props.peakToPeakVoltage,
      wave_shape: props.waveShape,
      phase: props.phase,
      duty_cycle: props.dutyCycle,
      pulse_delay: props.pulseDelay,
      rise_time: props.riseTime,
      fall_time: props.fallTime,
      pulse_width: props.pulseWidth,
      period: props.period,
      supplier_part_numbers: props.supplierPartNumbers,
      manufacturer_part_number: resolveManufacturerPartNumber(props),
      are_pins_interchangeable: true,
      display_name: props.displayName,
    } as any)
    this.source_component_id = source_component.source_component_id

    if (props.voltage !== undefined && props.peakToPeakVoltage !== undefined) {
      db.source_property_ignored_warning.insert({
        source_component_id: this.source_component_id,
        subcircuit_id: this.getSubcircuit().subcircuit_id ?? undefined,
        property_name: "peakToPeakVoltage",
        error_type: "source_property_ignored_warning",
        message: `${this.name || "unnamed voltage source"}: peakToPeakVoltage is ignored because voltage is set to ${formatSiUnit(props.voltage)}V. Use only one of voltage or peakToPeakVoltage.`,
      })
    }
  }

  doInitialSimulationRender() {
    const { db } = this.root!
    const { _parsedProps: props } = this

    const terminal1Port = this.portMap.terminal1!
    const terminal2Port = this.portMap.terminal2!
    const simulationVoltageSource = db.simulation_voltage_source.insert({
      is_dc_source: false,
      terminal1_source_port_id: terminal1Port.source_port_id ?? undefined,
      terminal2_source_port_id: terminal2Port.source_port_id ?? undefined,
      voltage: props.voltage,
      frequency: props.frequency,
      peak_to_peak_voltage: props.peakToPeakVoltage,
      wave_shape: props.waveShape,
      phase: props.phase,
      duty_cycle: props.dutyCycle,
      pulse_delay: props.pulseDelay,
      rise_time: props.riseTime,
      fall_time: props.fallTime,
      pulse_width: props.pulseWidth,
      period: props.period,
      ac_magnitude: props.acMagnitude,
      ac_phase: props.acPhase,
    })
    this.simulation_voltage_source_id =
      simulationVoltageSource.simulation_voltage_source_id
  }

  terminal1 = this.portMap.terminal1
  terminal2 = this.portMap.terminal2
}
