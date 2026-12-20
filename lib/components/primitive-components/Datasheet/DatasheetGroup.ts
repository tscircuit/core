import { datasheetGroupProps } from "@tscircuit/props"
import type { DatasheetBlockGroup } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  assertDatasheetParent,
  type DatasheetBlockContext,
} from "./datasheet-block"

export class DatasheetGroup extends PrimitiveComponent<
  typeof datasheetGroupProps
> {
  get config() {
    return { componentName: "datasheet.group", zodProps: datasheetGroupProps }
  }

  override doInitialAssignNameToUnnamedComponents() {}

  doInitialSourceRender() {
    assertDatasheetParent(this.parent)
  }

  getDatasheetBlock(context: DatasheetBlockContext): DatasheetBlockGroup {
    const { id, position } = context
    return {
      ...position,
      type: "datasheet_block_group",
      datasheet_block_group_id: id,
    }
  }
}
