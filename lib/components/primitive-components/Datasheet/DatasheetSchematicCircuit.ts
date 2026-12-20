import type { DatasheetProps } from "@tscircuit/props"
import {
  datasheet_schematic_element,
  type DatasheetSchematicElement,
} from "circuit-json"
import { createElement } from "react"
import { Circuit } from "../../../RootCircuit"

/** Native circuit scope for one figure. Parts and nets never reach the board. */
export class DatasheetSchematicCircuit extends Circuit {
  constructor(figure: DatasheetProps["schematic"]) {
    super({ platform: { pcbDisabled: true } })
    this.showSchematicComponentValues = figure.showComponentValues ?? true
    this.add(createElement("group", { subcircuit: true }, figure.children))
  }

  collectElements() {
    const rows: DatasheetSchematicElement[] = []
    const json = this.getCircuitJson()
    const error = json.find((row) => row.type.endsWith("_error"))
    if (error) {
      const reason = "message" in error ? error.message : error.type
      throw new Error(`Invalid datasheet schematic: ${reason}`)
    }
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
      rows.push(result.data)
    }
    if (
      !rows.some(
        (row) =>
          row.type.startsWith("schematic_") && row.type !== "schematic_group",
      )
    )
      throw new Error("A datasheet schematic needs drawable elements")
    return rows
  }
}
