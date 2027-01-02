import { pcbNoteLineProps } from "@tscircuit/props"
import { applyToPoint } from "transformation-matrix"
import { PrimitiveComponent } from "../base-components/PrimitiveComponent"

export class PcbNoteLine extends PrimitiveComponent<typeof pcbNoteLineProps> {
  pcb_note_line_id: string | null = null
  isPcbPrimitive = true

  get config() {
    return {
      componentName: "PcbNoteLine",
      zodProps: pcbNoteLineProps,
    }
  }

  doInitialPcbPrimitiveRender(): void {
    if (this.root?.pcbDisabled) return
    const { db } = this.root!
    const { _parsedProps: props } = this
    const subcircuit = this.getSubcircuit()
    const group = this.getGroup()
    const transform = this._computePcbGlobalTransformBeforeLayout()
    const { maybeFlipLayer } = this._getPcbPrimitiveFlippedHelpers()

    const start = applyToPoint(transform, { x: props.x1, y: props.y1 })
    const end = applyToPoint(transform, { x: props.x2, y: props.y2 })

    const pcb_component_id =
      this.parent?.pcb_component_id ??
      this.getPrimitiveContainer()?.pcb_component_id ??
      undefined

    const pcb_note_line = db.pcb_note_line.insert({
      pcb_component_id,
      subcircuit_id: subcircuit?.subcircuit_id ?? undefined,
      pcb_group_id: group?.pcb_group_id ?? undefined,
      x1: start.x,
      y1: start.y,
      x2: end.x,
      y2: end.y,
      layer: maybeFlipLayer(props.layer === "bottom" ? "bottom" : "top") as
        | "top"
        | "bottom",
      stroke_width: props.strokeWidth ?? 0.1,
      color: props.color,
      is_dashed: props.isDashed,
    })

    this.pcb_note_line_id = pcb_note_line.pcb_note_line_id
  }

  getPcbSize(): { width: number; height: number } {
    const { _parsedProps: props } = this
    return {
      width: Math.abs(props.x2 - props.x1),
      height: Math.abs(props.y2 - props.y1),
    }
  }

  _moveCircuitJsonElements({
    deltaX,
    deltaY,
  }: { deltaX: number; deltaY: number }) {
    if (this.root?.pcbDisabled) return
    const { db } = this.root!
    if (!this.pcb_note_line_id) return

    const line = db.pcb_note_line.get(this.pcb_note_line_id)
    if (line) {
      db.pcb_note_line.update(this.pcb_note_line_id, {
        x1: line.x1 + deltaX,
        y1: line.y1 + deltaY,
        x2: line.x2 + deltaX,
        y2: line.y2 + deltaY,
      })
    }
  }
}
