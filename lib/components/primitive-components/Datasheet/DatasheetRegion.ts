import { datasheetRegionProps } from "@tscircuit/props"
import type { DatasheetBlockRegion } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  assertDatasheetParent,
  type DatasheetBlockContext,
} from "./datasheet-block"
import { getDatasheetRegionBlock } from "./get-datasheet-region-block"

export class DatasheetRegion extends PrimitiveComponent<
  typeof datasheetRegionProps
> {
  get config() {
    return { componentName: "datasheet.region", zodProps: datasheetRegionProps }
  }

  override doInitialAssignNameToUnnamedComponents() {}

  doInitialSourceRender() {
    assertDatasheetParent(this.parent)
  }

  getDatasheetBlock(context: DatasheetBlockContext): DatasheetBlockRegion {
    const { id, position } = context
    return getDatasheetRegionBlock(this._parsedProps, position, id)
  }
}
