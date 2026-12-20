import { datasheetSectionProps } from "@tscircuit/props"
import type { DatasheetBlockSection } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  assertDatasheetParent,
  type DatasheetBlockContext,
} from "./datasheet-block"

export class DatasheetSection extends PrimitiveComponent<
  typeof datasheetSectionProps
> {
  get config() {
    return {
      componentName: "datasheet.section",
      zodProps: datasheetSectionProps,
    }
  }

  override doInitialAssignNameToUnnamedComponents() {}

  doInitialSourceRender() {
    assertDatasheetParent(this.parent)
  }

  getDatasheetBlock(context: DatasheetBlockContext): DatasheetBlockSection {
    const { id, position, parentLevel } = context
    const props = this._parsedProps
    return {
      ...position,
      type: "datasheet_block_section",
      datasheet_block_section_id: id,
      title: props.title,
      subtitle: props.subtitle,
      start: props.start,
      level: props.level ?? parentLevel + 1,
      layout: props.layout,
    }
  }
}
