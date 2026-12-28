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

export class OpAmp extends NormalComponent<typeof opampProps, OpAmpPinLabels> {
  private _isInitializingPorts = false

  private _hasConnectedPowerSupply(): boolean {
    if (
      this.props.connections?.positive_supply ||
      this.props.connections?.negative_supply
    ) {
      return true
    }

    const db = this.root?.db
    if (!db) return false

    const positivePortId = this.portMap.positive_supply?.source_port_id
    const negativePortId = this.portMap.negative_supply?.source_port_id
    if (!positivePortId && !negativePortId) return false

    return db.source_trace
      .list()
      .some((trace) =>
        trace.connected_source_port_ids.some(
          (id) => id === positivePortId || id === negativePortId,
        ),
      )
  }

  private _syncSchematicSymbolPorts(): void {
    if (
      this.props.symbol ||
      this.children.some((c) => c.componentName === "Symbol")
    ) {
      return
    }

    const symbolName = this._getSchematicSymbolName()
    const symbol = symbolName ? symbols[symbolName] : undefined
    if (!symbol) return

    const semanticBindings: Array<[Port | undefined, string]> = [
      [this.portMap.non_inverting_input, "inp1"],
      [this.portMap.inverting_input, "inp2"],
      [this.portMap.output, "out"],
      [this.portMap.positive_supply, "V+"],
      [this.portMap.negative_supply, "V-"],
    ]

    for (const port of this._getAllPortsFromChildren()) {
      port.schematicSymbolPortDef = null
    }

    let matchedCount = 0
    for (const [port, label] of semanticBindings) {
      if (!port) continue
      const symPort = symbol.ports.find((p) => p.labels.includes(label))
      if (symPort) {
        port.schematicSymbolPortDef = symPort
        matchedCount += 1
      }
    }

    if (matchedCount === 0) {
      const ports = this._getAllPortsFromChildren()
      for (const symPort of symbol.ports) {
        const pinLabel = symPort.labels.find((l) => /^(?:pin)?\d+$/.test(l))
        const pinNum = pinLabel ? Number(pinLabel.replace(/^pin/, "")) : null
        if (!pinNum) continue
        const port = ports.find((p) => p._parsedProps.pinNumber === pinNum)
        if (port) {
          port.schematicSymbolPortDef = symPort
        }
      }
    }
  }

  getSchematicSymbolName(): BaseSymbolName {
    if (this.props.symbolName) {
      return this.props.symbolName as BaseSymbolName
    }

    if (this._isInitializingPorts || this._hasConnectedPowerSupply()) {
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
    // Keep one canonical 5-pin numbering (pin1=non_inverting_input,
    // pin2=inverting_input, pin3=negative_supply, pin4=output,
    // pin5=positive_supply) regardless of whether supply pins are wired via
    // `connections`, `<trace>`, or left unconnected.
    this._isInitializingPorts = true
    try {
      super.initPorts({
        pinCount: 5,
        additionalAliases: {
          pin1: ["non_inverting_input"],
          pin2: ["inverting_input"],
          pin3: ["negative_supply", "vee", "vss", "gnd"],
          pin4: ["output"],
          pin5: ["positive_supply", "vcc", "vdd"],
        },
      })
    } finally {
      this._isInitializingPorts = false
    }

    this._syncSchematicSymbolPorts()
  }

  override doInitialSchematicComponentRender() {
    this._syncSchematicSymbolPorts()
    super.doInitialSchematicComponentRender()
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
