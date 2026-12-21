import { datasheetPageProps } from "@tscircuit/props"
import type { DatasheetBlockPage } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  getDatasheetBlockPlacement,
  type DatasheetBlockPlacement,
} from "./datasheet-block"

export class DatasheetPage extends PrimitiveComponent<
  typeof datasheetPageProps
> {
  datasheetBlock: DatasheetBlockPlacement | null = null

  get config() {
    return { componentName: "datasheet.page", zodProps: datasheetPageProps }
  }

  override remove(child: PrimitiveComponent) {
    super.remove(child)
    this._markDirty("SourceGroupRender")
  }

  override doInitialAssignNameToUnnamedComponents() {}

  doInitialSourceGroupRender() {
    this.parent?._markDirty?.("SourceGroupRender")
    if (this.parent?.componentName !== "DatasheetDocument")
      throw new Error("Place ds.page directly inside ds.document")
  }

  removeSourceGroupRender() {
    this.parent?._markDirty?.("SourceGroupRender")
  }

  doInitialSourceRender() {
    const { db } = this.root!
    const { id, position } = getDatasheetBlockPlacement(this)

    const props = this._parsedProps
    const page: DatasheetBlockPage = {
      ...position,
      type: "datasheet_block_page",
      datasheet_block_page_id: id,
      paper_size: props.paperSize,
      running_title: props.runningTitle,
    }
    db.datasheet_block_page.insert(page)
  }

  updateSourceRender() {
    this.removeSourceRender()
    this.doInitialSourceRender()
  }

  removeSourceRender() {
    if (!this.datasheetBlock) return
    const { db } = this.root!
    const { id } = this.datasheetBlock

    db.datasheet_block_page.delete(id)
  }
}
