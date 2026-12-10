import {
  currentSourceProps,
  resolveManufacturerPartNumber,
} from "@tscircuit/props"
import type {
  SimulationCurrentSource,
  SourceSimpleCurrentSourceInput,
} from "circuit-json"
import { formatSiUnit } from "format-si-unit"
import { type BaseSymbolName, type Ftype } from "lib/utils/constants"
import { createElectricalSiZodSchema } from "lib/utils/si-unit-parser"
import { NormalComponent } from "../base-components/NormalComponent/NormalComponent"

const currentSourceZodProps = currentSourceProps.extend({
  current: createElectricalSiZodSchema({
    expectedUnit: "A",
    propName: "current",
  }).optional(),
  frequency: createElectricalSiZodSchema({
    expectedUnit: "Hz",
    propName: "frequency",
  }).optional(),
  peakToPeakCurrent: createElectricalSiZodSchema({
    expectedUnit: "A",
    propName: "peakToPeakCurrent",
  }).optional(),
  acMagnitude: createElectricalSiZodSchema({
    expectedUnit: "A",
    propName: "acMagnitude",
  }).optional(),
})

import type { RenderPhase } from "lib/components/base-components/Renderable"
import { type WaveShape } from "./VoltageSource"

type SimulationCurrentSourceId =
  SimulationCurrentSource["simulation_current_source_id"]

export class CurrentSource extends NormalComponent<
  typeof currentSourceProps,
  "pos" | "neg"
> {
  simulation_current_source_id: SimulationCurrentSourceId | null = null

  get config() {
    const symbolName = "current_source"

    return {
      componentName: "CurrentSource",
      schematicSymbolName: symbolName,
      zodProps: currentSourceZodProps,
      sourceFtype: "simple_current_source" as Ftype,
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
        "CurrentSource requires a footprint when pcbX/pcbY or pcb edge position props are used",
      )
    }
    super.doInitialPcbComponentRender()
  }

  initPorts() {
    super.initPorts({
      additionalAliases: {
        pin1: ["pos"],
        pin2: ["neg"],
      },
    })
  }

  _getSchematicSymbolDisplayValue(): string | undefined {
    const { current, frequency, peakToPeakCurrent } = this._parsedProps
    const parts: string[] = []

    if (current !== undefined) {
      parts.push(`${formatSiUnit(current)}A`)
    }
    if (peakToPeakCurrent !== undefined) {
      parts.push(`${formatSiUnit(peakToPeakCurrent)}A p-p`)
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
      ftype: "simple_current_source",
      name: this.name,
      current: props.current,
      frequency: props.frequency,
      peak_to_peak_current: props.peakToPeakCurrent,
      wave_shape: props.waveShape,
      phase: props.phase,
      duty_cycle: props.dutyCycle,
      supplier_part_numbers: props.supplierPartNumbers,
      manufacturer_part_number: resolveManufacturerPartNumber(props),
      are_pins_interchangeable: true,
      display_name: props.displayName,
    } as SourceSimpleCurrentSourceInput)
    this.source_component_id = source_component.source_component_id
  }

  doInitialSimulationRender() {
    const { db } = this.root!
    const { _parsedProps: props } = this

    const isAc =
      props.frequency !== undefined ||
      props.peakToPeakCurrent !== undefined ||
      props.waveShape !== undefined ||
      props.acMagnitude !== undefined ||
      props.acPhase !== undefined

    const posPort = this.portMap.pos!
    const negPort = this.portMap.neg!

    if (isAc) {
      const simulationCurrentSource = db.simulation_current_source.insert({
        is_dc_source: false,
        terminal1_source_port_id: posPort.source_port_id ?? undefined,
        terminal2_source_port_id: negPort.source_port_id ?? undefined,
        current: props.current, // DC offset
        frequency: props.frequency,
        peak_to_peak_current: props.peakToPeakCurrent,
        wave_shape: props.waveShape,
        phase: props.phase,
        duty_cycle: props.dutyCycle,
        ac_magnitude: props.acMagnitude,
        ac_phase: props.acPhase,
      })
      this.simulation_current_source_id =
        simulationCurrentSource.simulation_current_source_id
    } else {
      if (props.current === undefined) return
      const simulationCurrentSource = db.simulation_current_source.insert({
        is_dc_source: true,
        positive_source_port_id: posPort.source_port_id ?? undefined,
        negative_source_port_id: negPort.source_port_id ?? undefined,
        current: props.current,
        ac_magnitude: props.acMagnitude,
        ac_phase: props.acPhase,
      })
      this.simulation_current_source_id =
        simulationCurrentSource.simulation_current_source_id
    }
  }

  pos = this.portMap.pos
  neg = this.portMap.neg
}
