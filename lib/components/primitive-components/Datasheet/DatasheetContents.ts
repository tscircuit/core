import { datasheetContentsProps } from "@tscircuit/props"
import type { DatasheetBlockContents } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  assertDatasheetParent,
  type DatasheetBlockContext,
} from "./datasheet-block"

export class DatasheetContents extends PrimitiveComponent<
  typeof datasheetContentsProps
> {
  get config() {
    return {
      componentName: "datasheet.contents",
      zodProps: datasheetContentsProps,
    }
  }

  override doInitialAssignNameToUnnamedComponents() {}

  doInitialSourceRender() {
    assertDatasheetParent(this.parent)
  }

  getDatasheetBlock(context: DatasheetBlockContext): DatasheetBlockContents {
    const { id, position } = context
    return {
      ...position,
      type: "datasheet_block_contents",
      datasheet_block_contents_id: id,
      start: this._parsedProps.start,
    }
  }
}
