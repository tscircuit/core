import {
  type CrystalPinLabels,
  crystalProps,
  resolveManufacturerPartNumber,
} from "@tscircuit/props"
import type {
  SourcePort,
  SourceSimpleCrystalInput,
  SourceTrace,
} from "circuit-json"
import { formatSiUnit } from "format-si-unit"
import { type BaseSymbolName, type Ftype } from "lib/utils/constants"
import { NormalComponent } from "../base-components/NormalComponent/NormalComponent"

type CrystalPorts = CrystalPinLabels | "X1" | "X2"
type SourcePortId = SourcePort["source_port_id"]
type SubcircuitConnectivityMapKey = NonNullable<
  SourceTrace["subcircuit_connectivity_map_key"]
>

const DEFAULT_CRYSTAL_MAX_TRACE_LENGTH_MM = 10
const DEFAULT_CRYSTAL_MAX_VIA_COUNT = 0

export class Crystal extends NormalComponent<
  typeof crystalProps,
  CrystalPorts
> {
  get config() {
    const symbolName =
      this.props.symbolName ??
      ((this._getResolvedPinVariant() === "four_pin"
        ? "crystal_4pin"
        : "crystal") as BaseSymbolName)

    return {
      schematicSymbolName: symbolName,
      componentName: "Crystal",
      zodProps: crystalProps,
      sourceFtype: "simple_crystal" as Ftype,
    }
  }

  /**
   * The explicit pinVariant prop wins. Without it, a footprint with four
   * pads (e.g. the default footprint="crystal", which is 4-pad) gets the
   * four-pin symbol so the ground pins aren't silently dropped from the
   * schematic. Without a footprint, the default stays two_pin.
   */
  _getResolvedPinVariant(): "two_pin" | "four_pin" {
    const props = this._parsedProps ?? this.props
    if (props.pinVariant) return props.pinVariant
    if (props.footprint && this.getPortsFromFootprint().length === 4) {
      return "four_pin"
    }
    return "two_pin"
  }

  initPorts() {
    const additionalAliases: Record<`pin${number}`, string[]> =
      this._getResolvedPinVariant() === "four_pin"
        ? {
            pin1: ["left1", "1", "X1"],
            pin2: ["top1", "2", "gnd1"],
            pin3: ["right1", "3", "X2"],
            pin4: ["bottom1", "4", "gnd2"],
          }
        : {
            pin1: ["pos", "left", "X1"],
            pin2: ["neg", "right", "X2"],
          }

    super.initPorts({
      additionalAliases,
    })
  }

  _getSchematicSymbolDisplayValue(): string | undefined {
    const freqDisplay = `${formatSiUnit(this._parsedProps.frequency)}Hz`
    if (this._parsedProps.loadCapacitance) {
      return `${freqDisplay} / ${formatSiUnit(
        this._parsedProps.loadCapacitance,
      )}F`
    }
    return freqDisplay
  }

  doInitialSourceRender() {
    const { db } = this.root!
    const { _parsedProps: props } = this
    const source_component = db.source_component.insert({
      name: this.name,
      ftype: "simple_crystal",
      manufacturer_part_number: resolveManufacturerPartNumber(props),
      supplier_part_numbers: props.supplierPartNumbers,
      frequency: props.frequency,
      load_capacitance: props.loadCapacitance,
      display_frequency: `${formatSiUnit(props.frequency)}Hz`,
      display_load_capacitance: `${formatSiUnit(props.loadCapacitance)}F`,
      pin_variant: this._getResolvedPinVariant(),
      are_pins_interchangeable: this._getResolvedPinVariant() === "two_pin",
      display_name: props.displayName,
    } as SourceSimpleCrystalInput)

    this.source_component_id = source_component.source_component_id
  }

  override doInitialSourceDesignRuleChecks(): void {
    super.doInitialSourceDesignRuleChecks()
    if (!this.source_component_id) return

    const { db } = this.root!
    const maximumTraceLength =
      this._parsedProps.maxTraceLength ?? DEFAULT_CRYSTAL_MAX_TRACE_LENGTH_MM
    const crystalSignalSourcePortIds = new Set<SourcePortId>()
    const crystalSignalConnectivityMapKeys =
      new Set<SubcircuitConnectivityMapKey>()

    for (const signalPort of [this.portMap.X1, this.portMap.X2]) {
      if (!signalPort.source_port_id) continue
      const sourcePort = db.source_port.get(signalPort.source_port_id)
      if (!sourcePort) continue

      crystalSignalSourcePortIds.add(signalPort.source_port_id)
      if (sourcePort.subcircuit_connectivity_map_key) {
        crystalSignalConnectivityMapKeys.add(
          sourcePort.subcircuit_connectivity_map_key,
        )
      }
    }

    for (const sourceTrace of db.source_trace.list()) {
      const isDirectlyConnectedToCrystal =
        sourceTrace.connected_source_port_ids.some((sourcePortId) =>
          crystalSignalSourcePortIds.has(sourcePortId),
        )
      const isOnCrystalNet =
        sourceTrace.subcircuit_connectivity_map_key !== undefined &&
        crystalSignalConnectivityMapKeys.has(
          sourceTrace.subcircuit_connectivity_map_key,
        )

      if (!isDirectlyConnectedToCrystal && !isOnCrystalNet) continue

      const needsMaximumTraceLength =
        typeof sourceTrace.max_length !== "number" ||
        sourceTrace.max_length > maximumTraceLength
      const needsMaximumViaCount =
        sourceTrace.max_via_count !== DEFAULT_CRYSTAL_MAX_VIA_COUNT

      if (!needsMaximumTraceLength && !needsMaximumViaCount) continue

      db.source_trace.update(sourceTrace.source_trace_id, {
        ...(needsMaximumTraceLength ? { max_length: maximumTraceLength } : {}),
        ...(needsMaximumViaCount
          ? { max_via_count: DEFAULT_CRYSTAL_MAX_VIA_COUNT }
          : {}),
      })
    }
  }
}
