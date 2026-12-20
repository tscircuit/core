import { datasheetProps } from "@tscircuit/props"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import { DatasheetDocumentComponent } from "./DatasheetDocumentComponent"

export abstract class DatasheetBlockComponent<
  Tag extends keyof typeof datasheetProps,
> extends PrimitiveComponent<(typeof datasheetProps)[Tag]> {
  abstract get tag(): Tag

  get config() {
    return {
      componentName: `datasheet.${this.tag}`,
      zodProps: datasheetProps[this.tag],
    }
  }

  override doInitialAssignNameToUnnamedComponents() {}
  doInitialSourceRender() {
    if (
      !(
        this.parent instanceof DatasheetDocumentComponent ||
        this.parent instanceof DatasheetBlockComponent
      )
    )
      throw new Error("Place datasheet blocks inside ds.document")
  }
}
