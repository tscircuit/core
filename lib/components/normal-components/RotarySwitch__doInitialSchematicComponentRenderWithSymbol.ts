import { SCHEMATIC_COMPONENT_OUTLINE_COLOR } from "lib/utils/constants"
import { applyToPoint, translate } from "transformation-matrix"
import type { RotarySwitch } from "./RotarySwitch"

export function RotarySwitch__doInitialSchematicComponentRenderWithSymbol(
  rotarySwitch: RotarySwitch,
): void {
  if (rotarySwitch.root?.schematicDisabled) return

  if (rotarySwitch._hasBuiltinSchematicSymbol()) {
    rotarySwitch._renderBuiltinSchematicSymbol()
    return
  }

  const symbol = rotarySwitch.getSchematicSymbol()
  if (!symbol || !rotarySwitch.source_component_id) return

  const { db } = rotarySwitch.root!
  const center = rotarySwitch._getGlobalSchematicPositionBeforeLayout()
  const schematicSheetId = rotarySwitch._resolveSchematicSheetId()
  const subcircuitId = rotarySwitch.getSubcircuit()?.subcircuit_id ?? undefined
  const displayLabel = rotarySwitch._getSchematicSymbolDisplayValue()

  const schematicComponent = db.schematic_component.insert({
    center,
    size: { ...symbol.size },
    source_component_id: rotarySwitch.source_component_id,
    is_box_with_pins: false,
    symbol_display_value: displayLabel,
    schematic_sheet_id: schematicSheetId,
  })
  rotarySwitch.schematic_component_id =
    schematicComponent.schematic_component_id

  const toWorld = translate(center.x, center.y)

  for (const primitive of symbol.primitives) {
    if (primitive.type === "path") {
      db.schematic_path.insert({
        schematic_component_id: schematicComponent.schematic_component_id,
        points: primitive.points.map((pt) => applyToPoint(toWorld, pt)),
        is_filled: primitive.fill ?? false,
        is_dashed: false,
        stroke_color: SCHEMATIC_COMPONENT_OUTLINE_COLOR,
        stroke_width: 0.02,
        subcircuit_id: subcircuitId,
        schematic_sheet_id: schematicSheetId,
      })
    } else if (primitive.type === "circle") {
      db.schematic_circle.insert({
        schematic_component_id: schematicComponent.schematic_component_id,
        center: applyToPoint(toWorld, { x: primitive.x, y: primitive.y }),
        radius: primitive.radius,
        stroke_width: 0.02,
        color: SCHEMATIC_COMPONENT_OUTLINE_COLOR,
        is_filled: primitive.fill,
        is_dashed: false,
        subcircuit_id: subcircuitId,
        schematic_sheet_id: schematicSheetId,
      })
    } else if (primitive.type === "text") {
      const textContent =
        primitive.text === "{REF}"
          ? (rotarySwitch._parsedProps.displayName ?? rotarySwitch.name ?? "")
          : primitive.text === "{VAL}"
            ? (displayLabel ?? "")
            : primitive.text
      if (!textContent) continue
      const worldPos = applyToPoint(toWorld, {
        x: primitive.x,
        y: primitive.y,
      })
      const orientation = rotarySwitch._getRotarySchematicOrientation()
      const isVertical = orientation === "up" || orientation === "down"
      db.schematic_text.insert({
        schematic_component_id: schematicComponent.schematic_component_id,
        text: textContent,
        position: worldPos,
        anchor: isVertical
          ? "left"
          : primitive.anchor === "middle_bottom"
            ? "bottom"
            : "top",
        rotation: 0,
        font_size: 0.18,
        color: "#006464",
        subcircuit_id: subcircuitId,
        schematic_sheet_id: schematicSheetId,
      })
    }
  }
}
