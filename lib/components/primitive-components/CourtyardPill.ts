import { getBoundsFromPoints } from "@tscircuit/math-utils"
import { courtyardPillProps } from "@tscircuit/props"
import type { PcbCourtyardOutline, PcbCourtyardPill } from "circuit-json"
import { sampleLocalPillOutline } from "lib/utils/courtyard/sample-local-pill-outline"
import { applyToPoint } from "transformation-matrix"
import { PrimitiveComponent } from "../base-components/PrimitiveComponent"

const QUARTER_TURN_AXIS_EPSILON = 1e-6

const validatedCourtyardPillProps = courtyardPillProps.extend({
  width: courtyardPillProps.shape.width.refine(
    (value) => Number.isFinite(value) && value > 0,
    "width must be a finite positive length",
  ),
  height: courtyardPillProps.shape.height.refine(
    (value) => Number.isFinite(value) && value > 0,
    "height must be a finite positive length",
  ),
  radius: courtyardPillProps.shape.radius.refine(
    (value) => Number.isFinite(value) && value >= 0,
    "radius must be a finite non-negative length",
  ),
})

const courtyardPillConfig = {
  componentName: "CourtyardPill",
  zodProps: validatedCourtyardPillProps,
}

export class CourtyardPill extends PrimitiveComponent<
  typeof courtyardPillProps
> {
  pcb_courtyard_pill_id: PcbCourtyardPill["pcb_courtyard_pill_id"] | null = null
  pcb_courtyard_outline_id:
    | PcbCourtyardOutline["pcb_courtyard_outline_id"]
    | null = null
  isPcbPrimitive = true

  get config() {
    return courtyardPillConfig
  }

  /**
   * Emits courtyard geometry in the right-handed board-world PCB frame
   * (`+X` right, `+Y` top, `+Z` above the board, units in mm).
   *
   * Because `pcb_courtyard_pill` carries no rotation field in `circuit-json`:
   * - At 0°/180° net rotation, emits `pcb_courtyard_pill` with authored sizes.
   * - At 90°/270° net rotation, swaps `width` and `height` on `pcb_courtyard_pill`.
   * - At arbitrary non-quarter-turn angles, transforms sampled local points via
   *   `PrimitiveComponent._computePcbGlobalTransformBeforeLayout()` (matching
   *   `CourtyardOutline.doInitialPcbPrimitiveRender`) and emits
   *   `pcb_courtyard_outline` so placement DRC checks the true rotated contour.
   */
  doInitialPcbPrimitiveRender(): void {
    if (this.root?.pcbDisabled) return
    const { db } = this.root!
    const { _parsedProps: props } = this
    const { maybeFlipLayer } = this._getPcbPrimitiveFlippedHelpers()
    const layer = maybeFlipLayer(props.layer ?? "top")

    if (layer !== "top" && layer !== "bottom") {
      throw new Error(
        `Invalid layer "${layer}" for CourtyardPill. Must be "top" or "bottom".`,
      )
    }

    const subcircuit = this.getSubcircuit()
    const pcb_component_id =
      this.parent?.pcb_component_id ??
      this.getPrimitiveContainer()?.pcb_component_id!
    const subcircuit_id = subcircuit?.subcircuit_id ?? undefined
    const pcb_group_id = this.getGroup()?.pcb_group_id ?? undefined

    // Paired with PrimitiveComponent._computePcbGlobalTransformBeforeLayout():
    // transforms footprint-local points (mm, +X right, +Y top) to board-world
    // points, while linear columns (a, b) and (c, d) transform local directions.
    const footprintLocalToBoardTransform =
      this._computePcbGlobalTransformBeforeLayout()
    const boardCenterPoint = applyToPoint(footprintLocalToBoardTransform, {
      x: 0,
      y: 0,
    })

    const boardWidthAxisDirectionX = footprintLocalToBoardTransform.a
    const boardWidthAxisDirectionY = footprintLocalToBoardTransform.b
    const axisScale =
      Math.hypot(boardWidthAxisDirectionX, boardWidthAxisDirectionY) || 1
    const clampedRadius = Math.min(
      props.radius,
      props.width / 2,
      props.height / 2,
    )

    this.pcb_courtyard_pill_id = null
    this.pcb_courtyard_outline_id = null

    if (
      Math.abs(boardWidthAxisDirectionY) <=
      QUARTER_TURN_AXIS_EPSILON * axisScale
    ) {
      const insertedPill = db.pcb_courtyard_pill.insert({
        pcb_component_id,
        layer,
        center: {
          x: boardCenterPoint.x,
          y: boardCenterPoint.y,
        },
        width: props.width,
        height: props.height,
        radius: clampedRadius,
        subcircuit_id,
        pcb_group_id,
      })
      this.pcb_courtyard_pill_id = insertedPill.pcb_courtyard_pill_id
      return
    }

    if (
      Math.abs(boardWidthAxisDirectionX) <=
      QUARTER_TURN_AXIS_EPSILON * axisScale
    ) {
      const insertedPill = db.pcb_courtyard_pill.insert({
        pcb_component_id,
        layer,
        center: {
          x: boardCenterPoint.x,
          y: boardCenterPoint.y,
        },
        width: props.height,
        height: props.width,
        radius: clampedRadius,
        subcircuit_id,
        pcb_group_id,
      })
      this.pcb_courtyard_pill_id = insertedPill.pcb_courtyard_pill_id
      return
    }

    const localOutlinePoints = sampleLocalPillOutline({
      width: props.width,
      height: props.height,
      radius: clampedRadius,
    })
    const boardOutlinePoints = localOutlinePoints.map((localPoint) => {
      const transformedPoint = applyToPoint(
        footprintLocalToBoardTransform,
        localPoint,
      )
      return {
        x: transformedPoint.x,
        y: transformedPoint.y,
      }
    })
    const linearDeterminant =
      footprintLocalToBoardTransform.a * footprintLocalToBoardTransform.d -
      footprintLocalToBoardTransform.b * footprintLocalToBoardTransform.c
    if (linearDeterminant < 0) {
      boardOutlinePoints.reverse()
    }

    const insertedOutline = db.pcb_courtyard_outline.insert({
      pcb_component_id,
      layer,
      outline: boardOutlinePoints,
      subcircuit_id,
      pcb_group_id,
    })
    this.pcb_courtyard_outline_id = insertedOutline.pcb_courtyard_outline_id
  }

  getPcbSize(): { width: number; height: number } {
    const { _parsedProps: props } = this
    return { width: props.width, height: props.height }
  }

  _getPcbCircuitJsonBounds(): {
    center: { x: number; y: number }
    bounds: { left: number; top: number; right: number; bottom: number }
    width: number
    height: number
  } {
    if (!this.root?.pcbDisabled && this.root?.db) {
      const { db } = this.root
      if (this.pcb_courtyard_pill_id) {
        const pill = db.pcb_courtyard_pill.get(this.pcb_courtyard_pill_id)
        if (pill) {
          return {
            center: { x: pill.center.x, y: pill.center.y },
            bounds: {
              left: pill.center.x - pill.width / 2,
              right: pill.center.x + pill.width / 2,
              top: pill.center.y + pill.height / 2,
              bottom: pill.center.y - pill.height / 2,
            },
            width: pill.width,
            height: pill.height,
          }
        }
      }
      if (this.pcb_courtyard_outline_id) {
        const outline = db.pcb_courtyard_outline.get(
          this.pcb_courtyard_outline_id,
        )
        const pointBounds = outline
          ? getBoundsFromPoints(outline.outline)
          : null
        if (pointBounds) {
          return {
            center: {
              x: (pointBounds.minX + pointBounds.maxX) / 2,
              y: (pointBounds.minY + pointBounds.maxY) / 2,
            },
            bounds: {
              left: pointBounds.minX,
              right: pointBounds.maxX,
              top: pointBounds.maxY,
              bottom: pointBounds.minY,
            },
            width: pointBounds.maxX - pointBounds.minX,
            height: pointBounds.maxY - pointBounds.minY,
          }
        }
      }
    }
    return super._getPcbCircuitJsonBounds()
  }

  _setPositionFromLayout(newCenter: { x: number; y: number }): void {
    if (this.root?.pcbDisabled) return
    const { db } = this.root!

    if (this.pcb_courtyard_pill_id) {
      db.pcb_courtyard_pill.update(this.pcb_courtyard_pill_id, {
        center: {
          x: newCenter.x,
          y: newCenter.y,
        },
      })
      return
    }

    if (this.pcb_courtyard_outline_id) {
      const currentOutline = db.pcb_courtyard_outline.get(
        this.pcb_courtyard_outline_id,
      )
      if (!currentOutline || currentOutline.outline.length === 0) return
      const pointBounds = getBoundsFromPoints(currentOutline.outline)
      if (!pointBounds) return
      const offsetX = newCenter.x - (pointBounds.minX + pointBounds.maxX) / 2
      const offsetY = newCenter.y - (pointBounds.minY + pointBounds.maxY) / 2
      db.pcb_courtyard_outline.update(this.pcb_courtyard_outline_id, {
        outline: currentOutline.outline.map((vertex) => ({
          x: vertex.x + offsetX,
          y: vertex.y + offsetY,
        })),
      })
    }
  }

  _moveCircuitJsonElements({
    deltaX,
    deltaY,
  }: { deltaX: number; deltaY: number }): void {
    if (this.root?.pcbDisabled) return
    const { db } = this.root!

    if (this.pcb_courtyard_pill_id) {
      const pill = db.pcb_courtyard_pill.get(this.pcb_courtyard_pill_id)
      if (pill) {
        db.pcb_courtyard_pill.update(this.pcb_courtyard_pill_id, {
          center: {
            x: pill.center.x + deltaX,
            y: pill.center.y + deltaY,
          },
        })
      }
      return
    }

    if (this.pcb_courtyard_outline_id) {
      const outline = db.pcb_courtyard_outline.get(
        this.pcb_courtyard_outline_id,
      )
      if (outline) {
        db.pcb_courtyard_outline.update(this.pcb_courtyard_outline_id, {
          outline: outline.outline.map((vertex) => ({
            x: vertex.x + deltaX,
            y: vertex.y + deltaY,
          })),
        })
      }
    }
  }
}
