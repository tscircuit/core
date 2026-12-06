import type { DatasheetProps } from "@tscircuit/props"
import {
  datasheet_schematic_element,
  type DatasheetContent,
  type DatasheetSchematicElement,
} from "circuit-json"
import { createElement } from "react"
import { Circuit } from "../../../RootCircuit"
import type { PendingFigure } from "./compile"
import { DatasheetPinState } from "./DatasheetPinState"
import type { PrimitiveComponent } from "../../base-components/PrimitiveComponent"

function collectNotes(
  node: PrimitiveComponent,
  result: DatasheetProps["pinstate"][],
) {
  if (node instanceof DatasheetPinState) result.push(node._parsedProps)
  for (const child of node.children) collectNotes(child, result)
}
function addPinState(
  rows: DatasheetSchematicElement[],
  note: DatasheetProps["pinstate"],
  index: number,
) {
  const split = note.pin.lastIndexOf(".")
  const component = note.pin.slice(0, split),
    pin = note.pin.slice(split + 1)
  const owners = rows.filter(
    (r) => r.type === "source_component" && r.name === component,
  )
  const ids = new Set(
    owners.flatMap((r) =>
      r.type === "source_component" ? [r.source_component_id] : [],
    ),
  )
  const sources = rows.filter(
    (r) =>
      r.type === "source_port" &&
      ids.has(r.source_component_id!) &&
      (r.name === pin || r.port_hints?.includes(pin)),
  )
  const ports = rows.filter((r) => r.type === "schematic_port")
  const source = sources.length === 1 ? sources[0] : undefined
  const port =
    source?.type === "source_port" &&
    ports.find((r) => r.source_port_id === source.source_port_id)
  if (!port)
    throw new Error(
      "Cannot uniquely locate pin-state annotation for " + note.pin,
    )
  const direction = port.facing_direction
  const x =
    port.center.x +
    (direction === "left" ? -0.9 : direction === "right" ? 0.9 : 0)
  const y =
    port.center.y +
    (direction === "up" ? 0.85 : direction === "down" ? -0.85 : 0)
  const color = note.color ?? "#222222"
  const id = "datasheet_pinstate_" + index
  rows.push({
    type: "schematic_path",
    schematic_path_id: id,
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
  for (const [n, value] of [note.lowLabel, note.highLabel].entries())
    rows.push({
      type: "schematic_text",
      schematic_text_id: id + "_" + n,
      text: value,
      position: { x, y: y + (n ? 0.33 : -0.33) },
      font_size: 0.23,
      rotation: 0,
      anchor: "center",
      color,
    })
}
export function renderFigure(
  p: DatasheetProps["schematic"],
  pending: PendingFigure[],
) {
  const circuit = new Circuit({ platform: { pcbDisabled: true } })
  circuit.isDatasheetSchematic = true
  circuit.add(createElement("group", { subcircuit: true }, p.children))
  circuit.render()
  function collect() {
    const rows: DatasheetSchematicElement[] = []
    const json = circuit.getCircuitJson()
    const error = json.find((row) => row.type.endsWith("_error"))
    if (error)
      throw new Error("Invalid datasheet schematic: " + JSON.stringify(error))
    for (const row of json) {
      if (!row.type.startsWith("source_") && !row.type.startsWith("schematic_"))
        continue
      if (
        row.type === "source_project_metadata" ||
        row.type.endsWith("_warning") ||
        row.type === "source_board"
      )
        continue
      const result = datasheet_schematic_element.safeParse(row)
      if (!result.success) {
        if (
          row.type.startsWith("schematic_") &&
          row.type !== "schematic_debug_object"
        )
          throw new Error(
            "Invalid native " +
              row.type +
              " in datasheet schematic: " +
              result.error.message,
          )
        continue
      }
      if (
        p.showComponentValues === false &&
        result.data.type === "schematic_component"
      )
        delete result.data.symbol_display_value
      rows.push(result.data)
    }
    const notes: DatasheetProps["pinstate"][] = []
    for (const child of circuit.children) collectNotes(child, notes)
    notes.forEach((note, i) => addPinState(rows, note, i))
    if (
      !rows.some(
        (row) =>
          row.type.startsWith("schematic_") && row.type !== "schematic_group",
      )
    )
      throw new Error("A datasheet schematic needs drawable elements")
    return rows
  }
  const v = p.viewport
  const figure: Extract<DatasheetContent, { kind: "schematic" }> = {
    kind: "schematic",
    alt: p.alt,
    size: p.size,
    caption: p.caption,
    aspect_ratio: p.aspectRatio,
    label_weight: p.labelWeight,
    viewport: v && {
      min_x: v.minX,
      min_y: v.minY,
      max_x: v.maxX,
      max_y: v.maxY,
    },
    circuit_json: [],
  }
  if (circuit.isDoneRendering()) figure.circuit_json = collect()
  else
    pending.push({ figure, finish: circuit.renderUntilSettled().then(collect) })
  return figure
}
