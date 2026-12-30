import { datasheetRegionProps } from "@tscircuit/props"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  getDatasheetBlockPlacement,
  type DatasheetBlockPlacement,
} from "./datasheet-block"
import { getDatasheetRegionBlock } from "./get-datasheet-region-block"

export class DatasheetRegion extends PrimitiveComponent<
  typeof datasheetRegionProps
> {
  datasheetBlock: DatasheetBlockPlacement | null = null

  get config() {
    return { componentName: "datasheet.region", zodProps: datasheetRegionProps }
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

    const region = getDatasheetRegionBlock(this._parsedProps, position, id)
    db.datasheet_block_region.insert(region)
  }

  updateSourceRender() {
    this.removeSourceRender()
    this.doInitialSourceRender()
  }

  removeSourceRender() {
    if (!this.datasheetBlock) return
    const { db } = this.root!
    const { id } = this.datasheetBlock

    db.datasheet_block_region.delete(id)
  }
}
