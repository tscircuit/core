import { datasheetEquationProps } from "@tscircuit/props"
import type { DatasheetBlockEquation } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  assertDatasheetParent,
  type DatasheetBlockContext,
} from "./datasheet-block"

export class DatasheetEquation extends PrimitiveComponent<
  typeof datasheetEquationProps
> {
  get config() {
    return {
      componentName: "datasheet.equation",
      zodProps: datasheetEquationProps,
    }
  }

  override doInitialAssignNameToUnnamedComponents() {}

  doInitialSourceRender() {
    assertDatasheetParent(this.parent)
  }

  getDatasheetBlock(context: DatasheetBlockContext): DatasheetBlockEquation {
    const { id, position } = context
    const { alt, latex } = this._parsedProps
    return {
      ...position,
      type: "datasheet_block_equation",
      datasheet_block_equation_id: id,
      alt,
      latex,
    }
  }
}
