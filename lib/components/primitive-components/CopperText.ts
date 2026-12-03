import type { LayerRef } from "circuit-json"
import { normalizeTextForCircuitJson } from "lib/utils/normalizeTextForCircuitJson"
import { copperTextProps } from "@tscircuit/props"
import { decomposeTSR } from "transformation-matrix"
import { PrimitiveComponent } from "../base-components/PrimitiveComponent"

export class CopperText extends PrimitiveComponent<typeof copperTextProps> {
  isPcbPrimitive = true
  pcb_copper_text_id: string | null = null
  pcb_copper_text_ids: string[] = []

  get config() {
    return {
      componentName: "CopperText",
      zodProps: copperTextProps,
    }
  }

  doInitialPcbPrimitiveRender(): void {
    if (this.root?.pcbDisabled) return
    const { db } = this.root!
    const { _parsedProps: props } = this
    const container = this.getPrimitiveContainer()!
    const position = this._getGlobalPcbPositionBeforeLayout()
    const subcircuit = this.getSubcircuit()
    this.pcb_copper_text_ids = []
    const { maybeFlipLayer, isFlipped } = this._getPcbPrimitiveFlippedHelpers()

    // Calculate rotation for copper text
    let rotation = 0

    // If the component has an explicit rotation, use that
    if (props.pcbRotation !== undefined && props.pcbRotation !== 0) {
      rotation = props.pcbRotation
    } else {
      // Otherwise, check for parent group rotations
      const globalTransform = this._computePcbGlobalTransformBeforeLayout()
      const decomposedTransform = decomposeTSR(globalTransform)
      rotation = (decomposedTransform.rotation.angle * 180) / Math.PI
    }
    // When text is on bottom layer, adjust rotation to keep text readable
    if (isFlipped) {
      rotation = (rotation + 180) % 360
    }

    const uniqueLayers = new Set<LayerRef>(
      (props.layers ?? []) as LayerRef[],
    )
    if (props.layer) uniqueLayers.add(props.layer as LayerRef)

    const targetLayers: LayerRef[] =
      uniqueLayers.size > 0 ? Array.from(uniqueLayers) : ["top"]

    for (const layer of targetLayers) {
      const pcb_copper_text = db.pcb_copper_text.insert({
        anchor_alignment: props.anchorAlignment,
        anchor_position: {
          x: position.x,
          y: position.y,
        },
        font: "tscircuit2024",
        font_size: props.fontSize!,
        layer: maybeFlipLayer(layer) as "top" | "bottom",
        text: normalizeTextForCircuitJson(props.text),
        ccw_rotation: rotation,
        is_mirrored: props.mirrored,
        is_knockout: props.knockout,
        pcb_component_id: container.pcb_component_id!,
        subcircuit_id: subcircuit?.subcircuit_id ?? undefined,
        pcb_group_id: this.getGroup()?.pcb_group_id ?? undefined,
      })
      this.pcb_copper_text_ids.push(pcb_copper_text.pcb_copper_text_id)
    }

    this.pcb_copper_text_id = this.pcb_copper_text_ids[0] ?? null
  }

  getPcbSize(): { width: number; height: number } {
    const { _parsedProps: props } = this
    const fontSize = props.fontSize ?? 1
    const text = props.text ?? ""
    const textWidth = text.length * fontSize
    const textHeight = fontSize
    return { width: textWidth * fontSize, height: textHeight * fontSize }
  }

  _moveCircuitJsonElements({
    deltaX,
    deltaY,
  }: { deltaX: number; deltaY: number }) {
    if (this.root?.pcbDisabled) return
    const { db } = this.root!

    for (const id of this.pcb_copper_text_ids) {
      const text = db.pcb_copper_text.get(id)
      if (text) {
        db.pcb_copper_text.update(id, {
          anchor_position: {
            x: text.anchor_position.x + deltaX,
            y: text.anchor_position.y + deltaY,
          },
        })
      }
    }
  }
}
