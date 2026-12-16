import { fabricationNoteDimensionProps } from "@tscircuit/props"
import type {
  PcbFabricationNoteDimension as PcbFabricationNoteDimensionRecord,
  Point,
} from "circuit-json"
import { applyToPoint, type Matrix } from "transformation-matrix"
import {
  formatPcbDimensionDistanceText,
  getPcbDimensionTargetPosition,
  resolvePcbDimensionSelectorTarget,
} from "lib/utils/pcb/resolve-pcb-dimension-endpoint"
import { resolvePcbDimensionOffsetDirection } from "lib/utils/pcb/resolve-pcb-dimension-offset-direction"
import { PrimitiveComponent } from "../base-components/PrimitiveComponent"

export class FabricationNoteDimension extends PrimitiveComponent<
  typeof fabricationNoteDimensionProps
> {
  fabrication_note_dimension_id: string | null = null
  isPcbPrimitive = true

  get config() {
    return {
      componentName: "FabricationNoteDimension",
      zodProps: fabricationNoteDimensionProps,
    }
  }

  private _resolvePoint(
    input: string | Point,
    transform: Matrix,
    options: { emitError?: boolean } = {},
  ): Point {
    if (typeof input === "string") {
      const target = resolvePcbDimensionSelectorTarget(
        this.getSubcircuit(),
        input,
      )
      if (!target) {
        if (options.emitError !== false) {
          this.renderError(
            `FabricationNoteDimension could not find selector "${input}"`,
          )
        }
        return applyToPoint(transform, { x: 0, y: 0 })
      }
      return getPcbDimensionTargetPosition(target, this.root?.db)
    }

    const numericX = typeof input.x === "string" ? parseFloat(input.x) : input.x
    const numericY = typeof input.y === "string" ? parseFloat(input.y) : input.y
    return applyToPoint(transform, { x: numericX, y: numericY })
  }

  doInitialPcbPrimitiveRender(): void {
    if (this.root?.pcbDisabled) return
    const { db } = this.root!
    const { _parsedProps: props } = this
    const transform = this._computePcbGlobalTransformBeforeLayout()
    const from = this._resolvePoint(props.from, transform)
    const to = this._resolvePoint(props.to, transform)
    const subcircuit = this.getSubcircuit()
    const group = this.getGroup()
    const { maybeFlipLayer } = this._getPcbPrimitiveFlippedHelpers()

    const layer = maybeFlipLayer(props.layer ?? "top")
    if (layer !== "top" && layer !== "bottom") {
      throw new Error(
        `Invalid layer "${layer}" for FabricationNoteDimension. Must be "top" or "bottom".`,
      )
    }

    const pcb_component_id =
      this.parent?.pcb_component_id ??
      this.getPrimitiveContainer()?.pcb_component_id!

    const text =
      props.text ??
      formatPcbDimensionDistanceText({ from, to, units: props.units ?? "mm" })

    const offsetDirection = resolvePcbDimensionOffsetDirection({
      from,
      offset: props.offset,
      offsetDirection: props.offsetDirection,
      to,
      transform,
    })

    const fabrication_note_dimension = db.pcb_fabrication_note_dimension.insert(
      {
        pcb_component_id,
        subcircuit_id: subcircuit?.subcircuit_id ?? undefined,
        pcb_group_id: group?.pcb_group_id ?? undefined,
        layer,
        from,
        to,
        text,
        offset: props.offset,
        offset_distance: props.offset,
        offset_direction: offsetDirection,
        font: props.font ?? "tscircuit2024",
        font_size: props.fontSize ?? 1,
        color: props.color,
        arrow_size: props.arrowSize ?? 1,
      },
    )

    this.fabrication_note_dimension_id =
      fabrication_note_dimension.pcb_fabrication_note_dimension_id
  }

  private _syncDimensionAfterLayout(): void {
    const root = this.root
    if (!root || root.pcbDisabled) return
    if (!this.fabrication_note_dimension_id) return

    const { _parsedProps: props } = this
    if (typeof props.from !== "string" && typeof props.to !== "string") return

    const { db } = root
    const existing = db.pcb_fabrication_note_dimension.get(
      this.fabrication_note_dimension_id,
    )
    if (!existing) return

    const transform = this._computePcbGlobalTransformBeforeLayout()
    const from =
      typeof props.from === "string"
        ? this._resolvePoint(props.from, transform, { emitError: false })
        : existing.from
    const to =
      typeof props.to === "string"
        ? this._resolvePoint(props.to, transform, { emitError: false })
        : existing.to

    const update: Partial<PcbFabricationNoteDimensionRecord> = {
      from,
      to,
    }

    if (props.text === undefined) {
      update.text = formatPcbDimensionDistanceText({
        from,
        to,
        units: props.units ?? "mm",
      })
    }

    if (props.offsetDirection === undefined) {
      update.offset_direction = resolvePcbDimensionOffsetDirection({
        from,
        offset: props.offset,
        offsetDirection: undefined,
        to,
        transform,
      })
    }

    db.pcb_fabrication_note_dimension.update(
      this.fabrication_note_dimension_id,
      update,
    )
  }

  doInitialPcbDimensionResolution(): void {
    this._syncDimensionAfterLayout()
  }

  updatePcbDimensionResolution(): void {
    this._syncDimensionAfterLayout()
  }

  _moveCircuitJsonElements({
    deltaX,
    deltaY,
  }: { deltaX: number; deltaY: number }) {
    if (this.root?.pcbDisabled) return
    const { db } = this.root!
    if (!this.fabrication_note_dimension_id) return

    const dimension = db.pcb_fabrication_note_dimension.get(
      this.fabrication_note_dimension_id,
    )
    if (dimension) {
      db.pcb_fabrication_note_dimension.update(
        this.fabrication_note_dimension_id,
        {
          from: {
            x: dimension.from.x + deltaX,
            y: dimension.from.y + deltaY,
          },
          to: {
            x: dimension.to.x + deltaX,
            y: dimension.to.y + deltaY,
          },
        },
      )
    }
  }

  getPcbSize(): { width: number; height: number } {
    const transform = this._computePcbGlobalTransformBeforeLayout()
    const from = this._resolvePoint(this._parsedProps.from, transform, {
      emitError: false,
    })
    const to = this._resolvePoint(this._parsedProps.to, transform, {
      emitError: false,
    })

    return {
      width: Math.abs(to.x - from.x),
      height: Math.abs(to.y - from.y),
    }
  }
}
