import { datasheetImageProps } from "@tscircuit/props"
import type { DatasheetBlockImage } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  getDatasheetBlockPlacement,
  type DatasheetBlockPlacement,
} from "./datasheet-block"

export class DatasheetImage extends PrimitiveComponent<
  typeof datasheetImageProps
> {
  datasheetBlock: DatasheetBlockPlacement | null = null

  get config() {
    return { componentName: "datasheet.image", zodProps: datasheetImageProps }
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

    const { alt, caption, size, src } = this._parsedProps
    const image: DatasheetBlockImage = {
      ...position,
      type: "datasheet_block_image",
      datasheet_block_image_id: id,
      alt,
      caption,
      size,
      src,
    }
    db.datasheet_block_image.insert(image)
  }

  updateSourceRender() {
    this.removeSourceRender()
    this.doInitialSourceRender()
  }

  removeSourceRender() {
    if (!this.datasheetBlock) return
    const { db } = this.root!
    const { id, region } = this.datasheetBlock

    db.datasheet_block_image.delete(id)
    if (region)
      db.datasheet_block_region.delete(region.datasheet_block_region_id)
  }
}
