import { datasheetHeaderProps } from "@tscircuit/props"
import type { DatasheetBlockHeader } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  getDatasheetBlockPlacement,
  type DatasheetBlockPlacement,
} from "./datasheet-block"

export class DatasheetHeader extends PrimitiveComponent<
  typeof datasheetHeaderProps
> {
  datasheetBlock: DatasheetBlockPlacement | null = null

  get config() {
    return { componentName: "datasheet.header", zodProps: datasheetHeaderProps }
  }

  override remove(child: PrimitiveComponent) {
    super.remove(child)
    this._markDirty("SourceGroupRender")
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
    const { id, position, region } = getDatasheetBlockPlacement(this)
    if (region) db.datasheet_block_region.insert(region)

    const header: DatasheetBlockHeader = {
      ...position,
      type: "datasheet_block_header",
      datasheet_block_header_id: id,
      title: this._parsedProps.title,
    }
    db.datasheet_block_header.insert(header)
  }

  updateSourceRender() {
    this.removeSourceRender()
    this.doInitialSourceRender()
  }

  removeSourceRender() {
    if (!this.datasheetBlock) return
    const { db } = this.root!
    const { id, region } = this.datasheetBlock

    db.datasheet_block_header.delete(id)
    if (region)
      db.datasheet_block_region.delete(region.datasheet_block_region_id)
  }
}
