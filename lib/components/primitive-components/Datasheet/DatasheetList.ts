import { datasheetListProps } from "@tscircuit/props"
import type { DatasheetBlockList } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  childPosition,
  getDatasheetBlockPlacement,
  type DatasheetBlockPlacement,
} from "./datasheet-block"

export class DatasheetList extends PrimitiveComponent<
  typeof datasheetListProps
> {
  datasheetBlock: DatasheetBlockPlacement | null = null

  get config() {
    return { componentName: "datasheet.list", zodProps: datasheetListProps }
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
    const block = getDatasheetBlockPlacement(this)
    const { id, position } = block

    const { items, ordered } = this._parsedProps
    const list: DatasheetBlockList = {
      ...position,
      type: "datasheet_block_list",
      datasheet_block_list_id: id,
      ordered,
    }
    db.datasheet_block_list.insert(list)
    let order = 0
    const add = (text: string, level: 0 | 1) => {
      const line = {
        ...childPosition(block, order),
        datasheet_block_list_item_id: id + "/item/" + order,
        text,
        level,
      }
      db.datasheet_block_list_item.insert(line)
      order++
    }
    for (const item of items) {
      if (typeof item === "string") add(item, 0)
      else {
        add(item.text, 0)
        for (const line of item.items) add(line, 1)
      }
    }
  }

  updateSourceRender() {
    this.removeSourceRender()
    this.doInitialSourceRender()
  }

  removeSourceRender() {
    if (!this.datasheetBlock) return
    const { db } = this.root!
    const { id } = this.datasheetBlock
    const parent = { parent_datasheet_block_id: id }
    for (const row of db.datasheet_block_list_item.list(parent))
      db.datasheet_block_list_item.delete(row.datasheet_block_list_item_id)
    db.datasheet_block_list.delete(id)
  }
}
