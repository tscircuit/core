import { resolveManufacturerPartNumber } from "@tscircuit/props"
import { type SimulationSwitch, frequency, ms } from "circuit-json"
import { Children, isValidElement } from "react"
import type { SchSymbol } from "schematic-symbols"
import { NormalComponent } from "../base-components/NormalComponent/NormalComponent"
import { RotarySwitch__doInitialSchematicComponentRenderWithSymbol } from "./RotarySwitch__doInitialSchematicComponentRenderWithSymbol"
import { RotarySwitch_initPorts } from "./RotarySwitch_initPorts"
import {
  type RotarySwitchOrientation,
  createRotarySwitchSchematicSymbol,
} from "./create-rotary-switch-schematic-symbol"
import {
  type RotarySwitchProps,
  rotarySwitchProps,
} from "./rotary-switch-props"

type RotarySimulationSwitchFields = Omit<
  SimulationSwitch,
  "type" | "simulation_switch_id"
> & {
  selected_position?: number
}

function hasRotarySimulationProps(props: RotarySwitchProps): boolean {
  return (
    props.simPosition !== undefined ||
    props.simSwitchFrequency !== undefined ||
    props.simCloseAt !== undefined ||
    props.simOpenAt !== undefined ||
    props.simStartClosed !== undefined ||
    props.simStartOpen !== undefined
  )
}

export class RotarySwitch extends NormalComponent<typeof rotarySwitchProps> {
  _usesSchematicBox(): boolean {
    const props = this._parsedProps ?? this.props
    return Boolean(
      props?.schPinArrangement ??
        props?.schPortArrangement ??
        (props &&
          "showAsSchematicBox" in props &&
          Reflect.get(props, "showAsSchematicBox")),
    )
  }

  _hasBuiltinSchematicSymbol(): boolean {
    if (this._usesSchematicBox()) return false
    return super.getSchematicSymbol() !== null
  }

  _renderBuiltinSchematicSymbol(): void {
    super._doInitialSchematicComponentRenderWithSymbol()
  }

  _getRotarySchematicOrientation(): RotarySwitchOrientation {
    const rawRotation = this._parsedProps?.schRotation ?? 0
    const normalized = ((rawRotation % 360) + 360) % 360
    if (normalized % 90 !== 0) {
      throw new Error(
        `Schematic rotation ${rawRotation} is not supported for ${this.componentName}`,
      )
    }
    if (normalized === 90) return "up"
    if (normalized === 180) return "left"
    if (normalized === 270) return "down"
    return "right"
  }

  _hasMountPort(): boolean {
    if (
      this._getAllPortsFromChildren().some(
        (port) =>
          port._parsedProps.pinNumber === undefined &&
          port
            .getNameAndAliases()
            .some((alias) => alias.toUpperCase() === "MP"),
      )
    ) {
      return true
    }

    const footprintChild = this.children.find(
      (child) => child.componentName === "Footprint",
    )
    if (
      footprintChild?.children.some(
        (fpPrimitive) =>
          Array.isArray(fpPrimitive.props?.portHints) &&
          fpPrimitive.props.portHints.some(
            (hint: string) =>
              typeof hint === "string" && hint.trim().toUpperCase() === "MP",
          ),
      )
    ) {
      return true
    }

    const rawFootprint = this.props.footprint
    if (
      isValidElement(rawFootprint) &&
      typeof rawFootprint.props === "object" &&
      rawFootprint.props !== null
    ) {
      const footprintChildrenNode = Reflect.get(rawFootprint.props, "children")
      const footprintElementChildren = Children.toArray(footprintChildrenNode)
      return footprintElementChildren.some((element) => {
        if (
          !isValidElement(element) ||
          typeof element.props !== "object" ||
          element.props === null
        ) {
          return false
        }
        const hints = Reflect.get(element.props, "portHints")
        return (
          Array.isArray(hints) &&
          hints.some(
            (hint) =>
              typeof hint === "string" && hint.trim().toUpperCase() === "MP",
          )
        )
      })
    }

    return false
  }

  get config() {
    const poles = this._parsedProps?.poles ?? this.props.poles ?? 1
    const positions = this._parsedProps?.positions ?? this.props.positions
    const usesBox = this._usesSchematicBox()
    return {
      componentName: "RotarySwitch",
      schematicSymbolName: usesBox
        ? undefined
        : (this.props.symbolName ?? `rotary_switch_${poles}x${positions}`),
      zodProps: rotarySwitchProps,
      shouldRenderAsSchematicBox: usesBox,
    }
  }

  override getRefDesPrefixes(): string[] {
    return ["SW", "S"]
  }

  override getSchematicSymbol(): SchSymbol | null {
    if (this._usesSchematicBox()) return null
    const builtin = super.getSchematicSymbol()
    if (builtin) return builtin

    const poles = this._parsedProps?.poles ?? 1
    const positions = this._parsedProps?.positions
    if (!positions || positions < 2) return null

    return createRotarySwitchSchematicSymbol({
      poles,
      positions,
      orientation: this._getRotarySchematicOrientation(),
      includeMountPin: this._hasMountPort(),
    })
  }

  override initPorts(): void {
    RotarySwitch_initPorts(this)
  }

  override _getPrimaryPinCount(): number {
    if (this._getSchematicPortArrangement()) {
      return this._getPinCountFromSchematicPortArrangement()
    }
    const poles = this._parsedProps?.poles ?? 1
    const positions = this._parsedProps?.positions ?? 2
    return poles * (positions + 1)
  }

  override _getDefaultSchematicBoxPortArrangement() {
    const poles = this._parsedProps?.poles ?? 1
    const positions = this._parsedProps?.positions ?? 2
    const totalThrows = poles * positions
    const commonPins = Array.from(
      { length: poles },
      (_, idx) => totalThrows + idx + 1,
    )
    const throwPins = Array.from({ length: totalThrows }, (_, idx) => idx + 1)
    return {
      leftSide: { direction: "top-to-bottom" as const, pins: commonPins },
      rightSide: { direction: "top-to-bottom" as const, pins: throwPins },
    }
  }

  override _getSchematicSymbolDisplayValue(): string {
    const mpn = resolveManufacturerPartNumber(this._parsedProps)
    if (mpn) return mpn
    const poles = this._parsedProps.poles ?? 1
    const positions = this._parsedProps.positions
    return `${poles}P${positions}T`
  }

  override _doInitialSchematicComponentRenderWithSymbol(): void {
    RotarySwitch__doInitialSchematicComponentRenderWithSymbol(this)
  }

  override doInitialSourceRender(): void {
    const { db } = this.root!
    const props = this._parsedProps
    const poles = props.poles ?? 1
    const positions = props.positions

    const sourceComponent = db.source_component.insert({
      ftype: "simple_switch",
      name: this.name,
      manufacturer_part_number: resolveManufacturerPartNumber(props),
      supplier_part_numbers: props.supplierPartNumbers,
      are_pins_interchangeable: false,
      display_name: props.displayName,
    })
    Reflect.deleteProperty(sourceComponent, "are_pins_interchangeable")
    Object.assign(sourceComponent, {
      ftype: "simple_rotary_switch" as const,
      poles,
      positions,
    })

    this.source_component_id = sourceComponent.source_component_id
  }

  doInitialSimulationRender(): void {
    const props = this._parsedProps
    if (!hasRotarySimulationProps(props)) return

    const { db } = this.root!
    const simulationSwitchFields: RotarySimulationSwitchFields = {
      source_component_id: this.source_component_id || "",
    }

    if (props.simPosition !== undefined) {
      simulationSwitchFields.selected_position = props.simPosition
    }
    if (props.simSwitchFrequency !== undefined) {
      simulationSwitchFields.switching_frequency = frequency.parse(
        props.simSwitchFrequency,
      )
    }
    if (props.simCloseAt !== undefined) {
      simulationSwitchFields.closes_at = ms.parse(props.simCloseAt)
    }
    if (props.simOpenAt !== undefined) {
      simulationSwitchFields.opens_at = ms.parse(props.simOpenAt)
    }
    if (props.simStartOpen !== undefined) {
      simulationSwitchFields.starts_closed = !props.simStartOpen
    }
    if (props.simStartClosed !== undefined) {
      simulationSwitchFields.starts_closed = props.simStartClosed
    }

    db.simulation_switch.insert(simulationSwitchFields)
  }
}
