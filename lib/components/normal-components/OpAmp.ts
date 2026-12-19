import {
  type OpAmpPinLabels,
  opampProps,
  resolveManufacturerPartNumber,
} from "@tscircuit/props"
import type { SimulationOpAmp, SourceSimpleOpAmp } from "circuit-json"
import { type BaseSymbolName, type Ftype } from "lib/utils/constants"
import { symbols } from "schematic-symbols"
import { NormalComponent } from "../base-components/NormalComponent/NormalComponent"
import type { Port } from "../primitive-components/Port"

const OPAMP_PIN_ALIASES = {
  pin1: ["non_inverting_input"],
  pin2: ["inverting_input"],
  pin3: ["output"],
  pin4: ["positive_supply", "vcc", "vdd"],
  pin5: ["negative_supply", "vee", "vss", "gnd"],
}

// The powered symbol numbers its terminals differently from the unpowered one
// (its output is terminal 4), so pins attach to terminals by role. This keeps
// the pin numbers, and the footprint pads they use, the same for both symbols.
const SYMBOL_PORT_LABEL_BY_PIN: Record<string, string> = {
  pin1: "inp1",
  pin2: "inp2",
  pin3: "out",
  pin4: "V+",
  pin5: "V-",
}

export class OpAmp extends NormalComponent<typeof opampProps, OpAmpPinLabels> {
  getSchematicSymbolName(): BaseSymbolName {
    if (this.props.symbolName) {
      return this.props.symbolName as BaseSymbolName
    }

    const hasPowerConnections =
      this.props.connections?.positive_supply ||
      this.props.connections?.negative_supply

    if (hasPowerConnections) {
      return "opamp_with_power"
    }

    return "opamp_no_power"
  }

  get config() {
    return {
      componentName: "OpAmp",
      schematicSymbolName: this.getSchematicSymbolName(),
      zodProps: opampProps,
      sourceFtype: "simple_op_amp" as Ftype,
    }
  }

  initPorts() {
    super.initPorts({
      pinCount: 5,
      additionalAliases: OPAMP_PIN_ALIASES,
      ignoreSymbolPorts: true,
    })

    const symbol = symbols[this._getSchematicSymbolNameOrThrow()]
    if (!symbol) return

    for (const port of this.selectAll<Port>("port")) {
      if (port._getSymbolAncestor()) continue
      const pinNumber = port._parsedProps.pinNumber
      const symbolPortLabel = SYMBOL_PORT_LABEL_BY_PIN[`pin${pinNumber}`]
      port.schematicSymbolPortDef =
        symbol.ports.find((symbolPort) =>
          symbolPort.labels.includes(symbolPortLabel),
        ) ??
        symbol.ports.find((symbolPort) =>
          symbolPort.labels.includes(String(pinNumber)),
        ) ??
        null
    }
  }

  doInitialSourceRender() {
    const { db } = this.root!
    const { _parsedProps: props } = this

    const source_component = db.source_component.insert({
      ftype: "simple_op_amp",
      name: this.name,
      supplier_part_numbers: props.supplierPartNumbers,
      manufacturer_part_number: resolveManufacturerPartNumber(props),
      display_name: props.displayName,
    } as Omit<SourceSimpleOpAmp, "source_component_id" | "type">)

    this.source_component_id = source_component.source_component_id
  }

  doInitialSimulationRender() {
    const { db } = this.root!

    const invertingInputPort = this.portMap.inverting_input
    const nonInvertingInputPort = this.portMap.non_inverting_input
    const outputPort = this.portMap.output
    const positiveSupplyPort = this.portMap.positive_supply
    const negativeSupplyPort = this.portMap.negative_supply

    if (
      !invertingInputPort?.source_port_id ||
      !nonInvertingInputPort?.source_port_id ||
      !outputPort?.source_port_id ||
      !positiveSupplyPort?.source_port_id ||
      !negativeSupplyPort?.source_port_id
    ) {
      return
    }

    db.simulation_op_amp.insert({
      type: "simulation_op_amp",
      source_component_id: this.source_component_id,
      inverting_input_source_port_id: invertingInputPort.source_port_id,
      non_inverting_input_source_port_id: nonInvertingInputPort.source_port_id,
      output_source_port_id: outputPort.source_port_id,
      positive_supply_source_port_id: positiveSupplyPort.source_port_id,
      negative_supply_source_port_id: negativeSupplyPort.source_port_id,
    } as SimulationOpAmp)
  }

  inverting_input = this.portMap.inverting_input
  non_inverting_input = this.portMap.non_inverting_input
  output = this.portMap.output
  positive_supply = this.portMap.positive_supply
  negative_supply = this.portMap.negative_supply
}
