import { datasheetColumnsProps } from "@tscircuit/props"
import type { DatasheetBlockColumns } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  getDatasheetBlockPlacement,
  type DatasheetBlockPlacement,
} from "./datasheet-block"

export class DatasheetColumns extends PrimitiveComponent<
  typeof datasheetColumnsProps
> {
  datasheetBlock: DatasheetBlockPlacement | null = null

  get config() {
    return {
      componentName: "datasheet.columns",
      zodProps: datasheetColumnsProps,
    }
  }

  override remove(child: PrimitiveComponent) {
    super.remove(child)
    this._markDirty("SourceGroupRender")
  }

  override doInitialAssignNameToUnnamedComponents() {}

  doInitialSourceGroupRender() {
    this.parent?._markDirty?.("SourceGroupRender")
    if (this.children.length !== 2)
      throw new Error("Place two children inside ds.columns")
  }

  removeSourceGroupRender() {
    this.parent?._markDirty?.("SourceGroupRender")
  }

  doInitialSourceRender() {
    const { db } = this.root!
    const { id, position } = getDatasheetBlockPlacement(this)

    const columns: DatasheetBlockColumns = {
      ...position,
      type: "datasheet_block_columns",
      datasheet_block_columns_id: id,
    }
    db.datasheet_block_columns.insert(columns)
  }

  updateSourceRender() {
    this.removeSourceRender()
    this.doInitialSourceRender()
  }

  removeSourceRender() {
    if (!this.datasheetBlock) return
    const { db } = this.root!
    const { id } = this.datasheetBlock

    db.datasheet_block_columns.delete(id)
  }
}
