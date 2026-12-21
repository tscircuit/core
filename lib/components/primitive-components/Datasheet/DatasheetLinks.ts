import { datasheetLinksProps } from "@tscircuit/props"
import type { DatasheetBlockLinks } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  childPosition,
  getDatasheetBlockPlacement,
  type DatasheetBlockPlacement,
} from "./datasheet-block"

export class DatasheetLinks extends PrimitiveComponent<
  typeof datasheetLinksProps
> {
  datasheetBlock: DatasheetBlockPlacement | null = null

  get config() {
    return { componentName: "datasheet.links", zodProps: datasheetLinksProps }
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

    const links: DatasheetBlockLinks = {
      ...position,
      type: "datasheet_block_links",
      datasheet_block_links_id: id,
    }
    db.datasheet_block_links.insert(links)
    for (const [order, [text, href]] of this._parsedProps.items.entries()) {
      const link = {
        ...childPosition(block, order),
        datasheet_block_link_id: id + "/link/" + order,
        text,
        href,
      }
      db.datasheet_block_link.insert(link)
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
    for (const row of db.datasheet_block_link.list(parent))
      db.datasheet_block_link.delete(row.datasheet_block_link_id)
    db.datasheet_block_links.delete(id)
  }
}
