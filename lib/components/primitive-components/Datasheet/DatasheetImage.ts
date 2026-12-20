import { datasheetImageProps } from "@tscircuit/props"
import type { DatasheetBlockImage } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  assertDatasheetParent,
  type DatasheetBlockContext,
} from "./datasheet-block"

export class DatasheetImage extends PrimitiveComponent<
  typeof datasheetImageProps
> {
  get config() {
    return { componentName: "datasheet.image", zodProps: datasheetImageProps }
  }

  override doInitialAssignNameToUnnamedComponents() {}

  doInitialSourceRender() {
    assertDatasheetParent(this.parent)
  }

  getDatasheetBlock(context: DatasheetBlockContext): DatasheetBlockImage {
    const { id, position } = context
    const { alt, caption, size, src } = this._parsedProps
    return {
      ...position,
      type: "datasheet_block_image",
      datasheet_block_image_id: id,
      alt,
      caption,
      size,
      src,
    }
  }
}
