import { datasheetContentsProps } from "@tscircuit/props"
import type { DatasheetBlockContents } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  childPosition,
  getDatasheetBlockPlacement,
  type DatasheetBlockPlacement,
  type DatasheetHeading,
} from "./datasheet-block"

export class DatasheetContents extends PrimitiveComponent<
  typeof datasheetContentsProps
> {
  datasheetBlock: DatasheetBlockPlacement | null = null
  headings: DatasheetHeading[] = []

  get config() {
    return {
      componentName: "datasheet.contents",
      zodProps: datasheetContentsProps,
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
    const block = getDatasheetBlockPlacement(this)
    const { id, position } = block

    const contents: DatasheetBlockContents = {
      ...position,
      type: "datasheet_block_contents",
      datasheet_block_contents_id: id,
      start: this._parsedProps.start,
    }
    db.datasheet_block_contents.insert(contents)
    const headings = this.headings.filter(
      (h) => h.level <= this._parsedProps.depth,
    )
    for (const [order, heading] of headings.entries()) {
      const entry = {
        ...childPosition(block, order),
        datasheet_block_contents_entry_id: id + "/entry/" + order,
        ...heading,
      }
      db.datasheet_block_contents_entry.insert(entry)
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
    for (const row of db.datasheet_block_contents_entry.list(parent))
      db.datasheet_block_contents_entry.delete(
        row.datasheet_block_contents_entry_id,
      )
    db.datasheet_block_contents.delete(id)
  }
}
