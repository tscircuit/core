import { datasheetSectionProps } from "@tscircuit/props"
import type { DatasheetBlockSection } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  getDatasheetBlockPlacement,
  type DatasheetBlockPlacement,
} from "./datasheet-block"

export class DatasheetSection extends PrimitiveComponent<
  typeof datasheetSectionProps
> {
  datasheetBlock: DatasheetBlockPlacement | null = null
  level = 1

  get config() {
    return {
      componentName: "datasheet.section",
      zodProps: datasheetSectionProps,
    }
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
    const props = this._parsedProps
    const section: DatasheetBlockSection = {
      ...position,
      type: "datasheet_block_section",
      datasheet_block_section_id: id,
      title: props.title,
      subtitle: props.subtitle,
      start: props.start,
      level: this.level,
      layout: props.layout,
    }
    db.datasheet_block_section.insert(section)
  }

  updateSourceRender() {
    this.removeSourceRender()
    this.doInitialSourceRender()
  }

  removeSourceRender() {
    if (!this.datasheetBlock) return
    const { db } = this.root!
    const { id, region } = this.datasheetBlock

    db.datasheet_block_section.delete(id)
    if (region)
      db.datasheet_block_region.delete(region.datasheet_block_region_id)
  }
}
