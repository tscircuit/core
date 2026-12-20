import { datasheetListProps } from "@tscircuit/props"
import type { DatasheetBlockList } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  assertDatasheetParent,
  type DatasheetBlockContext,
} from "./datasheet-block"

export class DatasheetList extends PrimitiveComponent<
  typeof datasheetListProps
> {
  get config() {
    return { componentName: "datasheet.list", zodProps: datasheetListProps }
  }

  override doInitialAssignNameToUnnamedComponents() {}

  doInitialSourceRender() {
    assertDatasheetParent(this.parent)
  }

  getDatasheetBlock(context: DatasheetBlockContext): DatasheetBlockList {
    const { id, position, childPosition, details } = context
    const { items, ordered } = this._parsedProps
    let order = 0
    const add = (text: string, level: 0 | 1) => {
      details.push({
        ...childPosition(order),
        type: "datasheet_block_list_item",
        datasheet_block_list_item_id: id + "/item/" + order,
        text,
        level,
      })
      order++
    }
    for (const item of items) {
      if (typeof item === "string") add(item, 0)
      else {
        add(item.text, 0)
        for (const line of item.items) add(line, 1)
      }
    }
    return {
      ...position,
      type: "datasheet_block_list",
      datasheet_block_list_id: id,
      ordered,
    }
  }
}
