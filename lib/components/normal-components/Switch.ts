import {
  type SwitchProps,
  resolveManufacturerPartNumber,
  switchProps,
} from "@tscircuit/props"
import { type SimulationSwitch, frequency, ms } from "circuit-json"
import type { BaseSymbolName } from "lib/utils/constants"
import { NormalComponent } from "../base-components/NormalComponent/NormalComponent"

function hasSimProps(props: SwitchProps) {
  return (
    props.simSwitchFrequency !== undefined ||
    props.simCloseAt !== undefined ||
    props.simOpenAt !== undefined ||
    props.simStartClosed !== undefined ||
    props.simStartOpen !== undefined
  )
}

type SwitchType = "spst" | "spdt" | "dpst" | "dpdt" | "rotary"

export class Switch extends NormalComponent<typeof switchProps> {
  private _getSwitchType(): SwitchType {
    const props = this._parsedProps
    if (!props) return "spst"

    if (props.dpdt) return "dpdt"
    if (props.spst) return "spst"
    if (props.spdt) return "spdt"
    if (props.dpst) return "dpst"
    if (props.rotary) return "rotary"

    return (props.type as SwitchType | undefined) ?? "spst"
  }

  get config() {
    const switchType = this._getSwitchType()
    const isNormallyClosed = this._parsedProps?.isNormallyClosed ?? false

    const symbolMap: Record<Exclude<SwitchType, "rotary">, BaseSymbolName> = {
      spst: isNormallyClosed ? "spst_normally_closed_switch" : "spst_switch",
      spdt: isNormallyClosed ? "spdt_normally_closed_switch" : "spdt_switch",
      dpst: isNormallyClosed ? "dpst_normally_closed_switch" : "dpst_switch",
      dpdt: isNormallyClosed ? "dpdt_normally_closed_switch" : "dpdt_switch",
    }

    const isRotary = switchType === "rotary"

    return {
      componentName: "Switch",
      schematicSymbolName: (this.props.symbolName ??
        (isRotary
          ? undefined
          : symbolMap[switchType as Exclude<SwitchType, "rotary">])) as
        | BaseSymbolName
        | undefined,
      zodProps: switchProps,
      shouldRenderAsSchematicBox: isRotary,
    }
  }

  /**
   * Rotary switches have no built-in schematic symbol. Render a generic box
   * with one common pin per pole on the left and every position pin on the
   * right. Pin numbers run 1..poles for the commons, then `positions` pins
   * per pole for the throws.
   */
  _getSchematicPortArrangement() {
    if (this._getSwitchType() !== "rotary") {
      return super._getSchematicPortArrangement()
    }

    const poles = this._parsedProps.poles ?? 1
    const positions = this._parsedProps.positions ?? 2

    return {
      leftSize: poles,
      rightSize: poles * positions,
    }
  }

  doInitialSourceRender() {
    const { db } = this.root!
    const props = this._parsedProps ?? {}

    const source_component = db.source_component.insert({
      ftype: "simple_switch",
      name: this.name,
      manufacturer_part_number: resolveManufacturerPartNumber(props),
      supplier_part_numbers: props.supplierPartNumbers,
      are_pins_interchangeable: this._getSwitchType() === "spst",
      display_name: props?.displayName,
    })

    this.source_component_id = source_component.source_component_id
  }

  doInitialSimulationRender() {
    const { _parsedProps: props } = this

    if (!hasSimProps(props)) {
      return
    }

    const { db } = this.root!

    const simulationSwitch: Omit<SimulationSwitch, "simulation_switch_id"> = {
      type: "simulation_switch",
      source_component_id: this.source_component_id || "",
    }

    if (props.simSwitchFrequency !== undefined) {
      simulationSwitch.switching_frequency = frequency.parse(
        props.simSwitchFrequency,
      )
    }
    if (props.simCloseAt !== undefined) {
      simulationSwitch.closes_at = ms.parse(props.simCloseAt)
    }
    if (props.simOpenAt !== undefined) {
      simulationSwitch.opens_at = ms.parse(props.simOpenAt)
    }

    // simStartClosed takes precedence
    if (props.simStartOpen !== undefined) {
      simulationSwitch.starts_closed = !props.simStartOpen
    }
    if (props.simStartClosed !== undefined) {
      simulationSwitch.starts_closed = props.simStartClosed
    }
    db.simulation_switch.insert(simulationSwitch)
  }
}
