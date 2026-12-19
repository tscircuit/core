import {
  pushButtonProps,
  resolveManufacturerPartNumber,
} from "@tscircuit/props"
import type { SourceSimplePushButton } from "circuit-json"
import {
  FTYPE,
  type BaseSymbolName,
  type PassivePorts,
} from "lib/utils/constants"
import { NormalComponent } from "../base-components/NormalComponent/NormalComponent"
import { symbols } from "schematic-symbols"

export class PushButton extends NormalComponent<
  typeof pushButtonProps,
  PassivePorts
> {
  get config() {
    return {
      componentName: "PushButton",
      schematicSymbolName: (this.props.symbolName ??
        ("push_button_normally_open_momentary" as BaseSymbolName)) as BaseSymbolName,
      zodProps: pushButtonProps,
      sourceFtype: FTYPE.simple_push_button,
    }
  }

  get defaultInternallyConnectedPinNames(): string[][] {
    return []
  }

  override initPorts() {
    // A custom drawing can use other pin numbers. A drawing without ports
    // still needs the default pair, just like the built-in symbol.
    const symbolPorts = this._getAllPortsFromChildren().filter(
      (port) => port._getSymbolAncestor() !== null,
    )
    super.initPorts({
      pinCount: symbolPorts.length ? 0 : 2,
      ignoreSymbolPorts: true,
    })

    // React symbol children arrive after construction. Read the children
    // again after initPorts to include new physical contacts.
    const ports = this._getAllPortsFromChildren()
    if (symbolPorts.length) {
      for (const port of ports) {
        if (!port._isPrimaryPort || symbolPorts.includes(port)) continue
        port.inheritedSymbolPort = port
          ._getPortsInternallyConnectedToThisPort()
          .find((terminal) => symbolPorts.includes(terminal))
      }
      return
    }

    const pin1Port = ports.find((port) => port.props.pinNumber === 1)
    if (!pin1Port) return

    const symbol = symbols[this._getSchematicSymbolNameOrThrow()]!

    const symPort1 = symbol.ports.find((p) => p.labels.includes("1"))
    const symPort2 = symbol.ports.find((p) => p.labels.includes("2"))

    pin1Port.schematicSymbolPortDef = symPort1!

    // Each symbol terminal has one physical owner. Other pads inherit that
    // terminal through their resolved internal connections (including aliases
    // and numeric pin declarations), rather than defining duplicate terminals.
    const firstTerminalPorts = new Set(
      pin1Port._getPortsInternallyConnectedToThisPort(),
    )
    const secondTerminalPort = ports
      .filter((port) => port !== pin1Port && !firstTerminalPorts.has(port))
      .sort((a, b) => (a.props.pinNumber ?? 0) - (b.props.pinNumber ?? 0))[0]
    if (secondTerminalPort) {
      secondTerminalPort.schematicSymbolPortDef = symPort2!
    }
  }

  doInitialSchematicSymbolResize() {
    if (this.root?.schematicDisabled || !this.props.symbol) return
    const { db } = this.root!
    // Renderable visits children first. Share the terminal's final schematic
    // geometry after resize and rotation, keeping each pad's own source pin.
    for (const port of this._getAllPortsFromChildren()) {
      const terminal = port.inheritedSymbolPort
      if (!terminal?.schematic_port_id || !port.schematic_port_id) continue
      const drawing = db.schematic_port.get(terminal.schematic_port_id)
      if (!drawing) continue
      port.facingDirection = terminal.facingDirection
      db.schematic_port.update(port.schematic_port_id, {
        center: { ...drawing.center },
        facing_direction: drawing.facing_direction,
        side_of_component: drawing.side_of_component,
        distance_from_component_edge: drawing.distance_from_component_edge,
      })
    }
  }

  doInitialSourceRender() {
    const { db } = this.root!
    const { _parsedProps: props } = this
    const source_component = db.source_component.insert({
      name: this.name,
      ftype: FTYPE.simple_push_button,
      supplier_part_numbers: props.supplierPartNumbers,
      manufacturer_part_number: resolveManufacturerPartNumber(props),
      are_pins_interchangeable: true,
      display_name: props.displayName,
    } as SourceSimplePushButton)
    this.source_component_id = source_component.source_component_id
  }
}
