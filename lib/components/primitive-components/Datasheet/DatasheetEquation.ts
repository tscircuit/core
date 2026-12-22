import { datasheetEquationProps } from "@tscircuit/props"
import type { DatasheetBlockEquation } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  getDatasheetBlockPlacement,
  type DatasheetBlockPlacement,
} from "./datasheet-block"

export class DatasheetEquation extends PrimitiveComponent<
  typeof datasheetEquationProps
> {
  datasheetBlock: DatasheetBlockPlacement | null = null

  get config() {
    return {
      componentName: "datasheet.equation",
      zodProps: datasheetEquationProps,
    }
  }

  override doInitialAssignNameToUnnamedComponents() {}

  doInitialSourceGroupRender() {
    this.parent?._markDirty?.("SourceGroupRender")
  }

  removeSourceGroupRender() {
    this.parent?._markDirty?.("SourceGroupRender")
  }

  doInitialSourceRender() {
    const { db } = this.root!
    const { id, position } = getDatasheetBlockPlacement(this)

    const { alt, latex } = this._parsedProps
    const equation: DatasheetBlockEquation = {
      ...position,
      type: "datasheet_block_equation",
      datasheet_block_equation_id: id,
      alt,
      latex,
    }
    db.datasheet_block_equation.insert(equation)
  }

  updateSourceRender() {
    this.removeSourceRender()
    this.doInitialSourceRender()
  }

  removeSourceRender() {
    if (!this.datasheetBlock) return
    const { db } = this.root!
    const { id } = this.datasheetBlock

    db.datasheet_block_equation.delete(id)
  }
}
