import { datasheetHeaderProps } from "@tscircuit/props"
import type { DatasheetBlockHeader } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  assertDatasheetParent,
  type DatasheetBlockContext,
} from "./datasheet-block"

export class DatasheetHeader extends PrimitiveComponent<
  typeof datasheetHeaderProps
> {
  get config() {
    return { componentName: "datasheet.header", zodProps: datasheetHeaderProps }
  }

  override doInitialAssignNameToUnnamedComponents() {}

  doInitialSourceRender() {
    assertDatasheetParent(this.parent)
  }

  getDatasheetBlock(context: DatasheetBlockContext): DatasheetBlockHeader {
    const { id, position } = context
    return {
      ...position,
      type: "datasheet_block_header",
      datasheet_block_header_id: id,
      title: this._parsedProps.title,
    }
  }
}
