import { datasheetCodeProps } from "@tscircuit/props"
import type { DatasheetBlockCode } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  getDatasheetBlockPlacement,
  type DatasheetBlockPlacement,
} from "./datasheet-block"

export class DatasheetCode extends PrimitiveComponent<
  typeof datasheetCodeProps
> {
  static readonly handlesOwnChildren = true

  datasheetBlock: DatasheetBlockPlacement | null = null

  get config() {
    return { componentName: "datasheet.code", zodProps: datasheetCodeProps }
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

    const code: DatasheetBlockCode = {
      ...position,
      type: "datasheet_block_code",
      datasheet_block_code_id: id,
      text: this._parsedProps.children,
    }
    db.datasheet_block_code.insert(code)
  }

  updateSourceRender() {
    this.removeSourceRender()
    this.doInitialSourceRender()
  }

  removeSourceRender() {
    if (!this.datasheetBlock) return
    const { db } = this.root!
    const { id } = this.datasheetBlock

    db.datasheet_block_code.delete(id)
  }
}
