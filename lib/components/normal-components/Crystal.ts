import {
  type CrystalPinLabels,
  crystalProps,
  type PinVariant,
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
import { isFootprinterString } from "../base-components/NormalComponent/utils/isFootprinterString"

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
      ((this._getPinVariant() === "four_pin"
        ? "crystal_4pin"
        : "crystal") as BaseSymbolName)

    return {
      schematicSymbolName: symbolName,
      componentName: "Crystal",
      zodProps: crystalProps,
      sourceFtype: "simple_crystal" as Ftype,
    }
  }

  private _footprintPinCountCache?: {
    childrenVersion: number
    pinCount: number
  }

  /**
   * Most 4-pad crystals (3225, 2520, 2016) have the crystal on pads 1 and 3
   * and the lid on pads 2 and 4, which is the four_pin layout. So a 4-pin
   * footprinter footprint uses four_pin when pinVariant isn't set.
   *
   * Only footprinter strings are inferred: their pads exist before the ports
   * are created, and the X1/X2 aliases can't move to other ports afterwards.
   */
  _getPinVariant(): PinVariant {
    const props = this._parsedProps
    // config is read once before the props are parsed, only for zodProps
    if (!props) return this.props.pinVariant ?? "two_pin"
    if (props.pinVariant) return props.pinVariant
    if (!isFootprinterString(props.footprint)) return "two_pin"
    return this._getFootprintPinCount() === 4 ? "four_pin" : "two_pin"
  }

  private _getFootprintPinCount(): number {
    if (
      this._footprintPinCountCache?.childrenVersion !== this._childrenVersion
    ) {
      this._footprintPinCountCache = {
        childrenVersion: this._childrenVersion,
        pinCount: this.getPortsFromFootprint().filter(
          (port) => port._isPrimaryPort,
        ).length,
      }
    }
    return this._footprintPinCountCache.pinCount
  }

  initPorts() {
    const additionalAliases: Record<`pin${number}`, string[]> =
      this._getPinVariant() === "four_pin"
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
    const pinVariant = this._getPinVariant()
    const source_component = db.source_component.insert({
      name: this.name,
      ftype: "simple_crystal",
      manufacturer_part_number: resolveManufacturerPartNumber(props),
      supplier_part_numbers: props.supplierPartNumbers,
      frequency: props.frequency,
      load_capacitance: props.loadCapacitance,
      display_frequency: `${formatSiUnit(props.frequency)}Hz`,
      display_load_capacitance: `${formatSiUnit(props.loadCapacitance)}F`,
      pin_variant: pinVariant,
      are_pins_interchangeable: pinVariant === "two_pin",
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
