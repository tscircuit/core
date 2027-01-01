import {
  ledProps,
  type PartsEngine,
  resolveManufacturerPartNumber,
} from "@tscircuit/props"
import type {
  BaseSymbolName,
  Ftype,
  PolarizedPassivePorts,
} from "lib/utils/constants"
import { symbols } from "schematic-symbols"
import { NormalComponent } from "../base-components/NormalComponent/NormalComponent"
import { isFootprinterString } from "../base-components/NormalComponent/utils/isFootprinterString"
import { getDiodePortOptions } from "lib/utils/footprints/get-diode-port-options"
import { resolveDiodeFootprint } from "lib/utils/footprints/resolve-diode-footprint"
import { resolveSelectedLedPin1Polarity } from "../base-components/NormalComponent/NormalComponent_doInitialPartOrientationAnalysis"
import type { Port } from "../primitive-components/Port"

export class Led extends NormalComponent<
  typeof ledProps,
  PolarizedPassivePorts
> {
  resolveFootprint() {
    const footprint = super.resolveFootprint()
    if (!isFootprinterString(footprint)) return footprint
    return resolveDiodeFootprint(footprint, {
      name: this.name ?? "Led",
      pinLabels: this._resolvePinLabels(),
    }).footprint
  }

  get config() {
    const symbolMap: Record<string, BaseSymbolName> = {
      laser: "laser_diode",
    }

    const variantSymbol = this.props.laser ? "laser" : null

    const baseSymbolName = variantSymbol
      ? symbolMap[variantSymbol]
      : (this.props.symbolName ?? "led")
    const compactSize =
      this.props.schSize === "sm" || this.props.schSize === "xs"
        ? this.props.schSize
        : undefined
    const compactSymbolName =
      compactSize && baseSymbolName === "led" ? `led_${compactSize}` : undefined
    const schematicSymbolName =
      compactSymbolName && `${compactSymbolName}_right` in symbols
        ? compactSymbolName
        : baseSymbolName

    return {
      schematicSymbolName,
      componentName: "Led",
      zodProps: ledProps,
      sourceFtype: "simple_led" as Ftype,
    }
  }

  private readonly defaultChildCount = this.children.length
  private resolvingPolarity = false

  doInitialFetchPartFootprint() {
    const { footprint, pinLabels, supplierPartNumbers, symbol, doNotPlace } =
      this.props
    if (
      typeof footprint !== "string" ||
      !/^(0402|0603|0805|1206)$/.test(footprint) ||
      pinLabels ||
      supplierPartNumbers ||
      symbol ||
      this.props.laser ||
      this.props.symbolName ||
      this.props.cadModel ||
      resolveManufacturerPartNumber(this.props) ||
      this.children.length !== this.defaultChildCount ||
      this._impliedFootprintPinLabels ||
      this.root?.platform?.enablePartOrientationAnalysis === false ||
      this.root?.pcbDisabled ||
      doNotPlace ||
      this.getInheritedProperty("bomDisabled") ||
      this.getInheritedProperty("partsEngineDisabled")
    )
      return
    const partsEngine = this.getInheritedProperty("partsEngine") as
      | PartsEngine
      | undefined
    if (!partsEngine?.fetchPartCircuitJson) return

    // The constructor provisionally created the default pads and ports.
    // Hold them back from SourceRender while we resolve the selected part.
    this.resolvingPolarity = true
    for (const child of this.children) this.remove(child)
    this._queueAsyncEffect("resolve-led-polarity", async () => {
      try {
        // SourceRender produces the exact object the parts engine normally sees.
        await Promise.resolve()
        const { db } = this.root!
        const sourceComponent = db.source_component.get(
          this.source_component_id!,
        )
        if (!sourceComponent) return
        this._footprintSupplierLookup = this._getSupplierPartNumbers(
          partsEngine,
          sourceComponent,
          footprint,
        )
        const pin1Polarity = await resolveSelectedLedPin1Polarity({
          component: this,
          partsEngine,
          supplierPartNumbers: await this._footprintSupplierLookup,
        })
        if (pin1Polarity === "cathode") {
          this._impliedFootprintPinLabels = {
            pin1: ["cathode", "neg"],
            pin2: ["anode", "pos"],
          }
        }
      } catch {
        // PartsEngineRender still receives the original rejected lookup and
        // reports its warning. Missing orientation leaves the default intact.
      }
    })
  }

  doInitialResolveFootprintPinLabels() {
    // This phase waits for all footprint lookups. Create the children in board
    // order, independent of which supplier request finished first.
    if (this.resolvingPolarity) {
      this.resolvingPolarity = false
      this._addChildrenFromStringFootprint()
      this.initPorts()
    }
    super.doInitialResolveFootprintPinLabels()
  }

  initPorts() {
    if (this.resolvingPolarity) return
    super.initPorts(getDiodePortOptions(this))
  }

  _getSchematicSymbolDisplayValue(): string | undefined {
    return (
      this._parsedProps.schDisplayValue || this._parsedProps.color || undefined
    )
  }

  getFootprinterString(): string | null {
    const baseFootprint = super.getFootprinterString()
    if (baseFootprint && this.props.color) {
      return `${baseFootprint}_color(${this.props.color})`
    }
    return baseFootprint
  }

  doInitialSourceRender() {
    const { db } = this.root!
    const { _parsedProps: props } = this
    const source_component = db.source_component.insert({
      ftype: "simple_led",
      name: this.name,
      wave_length: props.wavelength,
      color: props.color,
      symbol_display_value: this._getSchematicSymbolDisplayValue(),
      manufacturer_part_number: resolveManufacturerPartNumber(props),
      supplier_part_numbers: props.supplierPartNumbers,
      are_pins_interchangeable: false,
      display_name: props.displayName,
    } as any)
    this.source_component_id = source_component.source_component_id
  }

  get pos(): Port {
    return this.portMap.pos
  }

  get anode(): Port {
    return this.portMap.anode
  }

  get neg(): Port {
    return this.portMap.neg
  }

  get cathode(): Port {
    return this.portMap.cathode
  }
}
