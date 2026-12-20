import { datasheetColumnsProps } from "@tscircuit/props"
import type { DatasheetBlockColumns } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  assertDatasheetParent,
  type DatasheetBlockContext,
} from "./datasheet-block"

export class DatasheetColumns extends PrimitiveComponent<
  typeof datasheetColumnsProps
> {
  get config() {
    return {
      componentName: "datasheet.columns",
      zodProps: datasheetColumnsProps,
    }
  }

  override doInitialAssignNameToUnnamedComponents() {}

  doInitialSourceRender() {
    assertDatasheetParent(this.parent)
    if (this.children.length !== 2)
      throw new Error("Place two children inside ds.columns")
  }

  getDatasheetBlock(context: DatasheetBlockContext): DatasheetBlockColumns {
    const { id, position } = context
    return {
      ...position,
      type: "datasheet_block_columns",
      datasheet_block_columns_id: id,
    }
  }
}
