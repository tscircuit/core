import { datasheetCodeProps } from "@tscircuit/props"
import type { DatasheetBlockCode } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  assertDatasheetParent,
  type DatasheetBlockContext,
} from "./datasheet-block"

export class DatasheetCode extends PrimitiveComponent<
  typeof datasheetCodeProps
> {
  static readonly handlesOwnChildren = true

  get config() {
    return { componentName: "datasheet.code", zodProps: datasheetCodeProps }
  }

  override doInitialAssignNameToUnnamedComponents() {}

  doInitialSourceRender() {
    assertDatasheetParent(this.parent)
  }

  getDatasheetBlock(context: DatasheetBlockContext): DatasheetBlockCode {
    const { id, position } = context
    return {
      ...position,
      type: "datasheet_block_code",
      datasheet_block_code_id: id,
      text: this._parsedProps.children,
    }
  }
}
