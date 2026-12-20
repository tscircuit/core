import { datasheetPinStateProps } from "@tscircuit/props"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import { Port } from "../Port"
import { DatasheetSchematicCircuit } from "./DatasheetSchematicCircuit"

export class DatasheetPinState extends PrimitiveComponent<
  typeof datasheetPinStateProps
> {
  get config() {
    return {
      componentName: "DatasheetPinState",
      zodProps: datasheetPinStateProps,
    }
  }
  override doInitialAssignNameToUnnamedComponents() {}
  doInitialSourceRender() {
    if (!(this.root instanceof DatasheetSchematicCircuit))
      throw new Error("Place ds.pinstate inside ds.schematic")
  }

  /** Put the low/high transition just outside the port after layout.
   * Schematic-world positions are in mm, with +X right and +Y up.
   */
  doInitialSchematicTraceRender() {
    const { pin, lowLabel, highLabel, color = "#222222" } = this._parsedProps
    const { db } = this.root!
    const matches = this.getSubcircuit()
      .selectAll(pin)
      .filter((p) => p instanceof Port)
    const target = matches[0]
    if (matches.length !== 1 || !target?.schematic_port_id) {
      throw new Error(`Cannot uniquely locate pin-state annotation for ${pin}`)
    }
    target.hasSchematicAnnotation = true
    const port = db.schematic_port.get(target.schematic_port_id)!
    const { facing_direction: direction, schematic_sheet_id } = port
    const x =
      port.center.x +
      (direction === "left" ? -0.9 : direction === "right" ? 0.9 : 0)
    const y =
      port.center.y +
      (direction === "up" ? 0.85 : direction === "down" ? -0.85 : 0)
    db.schematic_path.insert({
      schematic_sheet_id,
      is_dashed: false,
      stroke_color: color,
      stroke_width: 0.035,
      points: [
        { x: x - 0.28, y: y - 0.12 },
        { x, y: y - 0.12 },
        { x, y: y + 0.12 },
        { x: x + 0.28, y: y + 0.12 },
      ],
    })
    for (const [i, text] of [lowLabel, highLabel].entries()) {
      db.schematic_text.insert({
        schematic_sheet_id,
        text,
        position: { x, y: y + (i ? 0.33 : -0.33) },
        font_size: 0.23,
        rotation: 0,
        anchor: "center",
        color,
      })
    }
  }
}
