import { datasheetGroupProps } from "@tscircuit/props"
import type { DatasheetBlockGroup } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  getDatasheetBlockPlacement,
  type DatasheetBlockPlacement,
} from "./datasheet-block"

export class DatasheetGroup extends PrimitiveComponent<
  typeof datasheetGroupProps
> {
  datasheetBlock: DatasheetBlockPlacement | null = null

  get config() {
    return { componentName: "datasheet.group", zodProps: datasheetGroupProps }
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
    const { id, position } = getDatasheetBlockPlacement(this)

    const group: DatasheetBlockGroup = {
      ...position,
      type: "datasheet_block_group",
      datasheet_block_group_id: id,
    }
    db.datasheet_block_group.insert(group)
  }

  updateSourceRender() {
    this.removeSourceRender()
    this.doInitialSourceRender()
  }

  removeSourceRender() {
    if (!this.datasheetBlock) return
    const { db } = this.root!
    const { id } = this.datasheetBlock

    db.datasheet_block_group.delete(id)
  }
}
