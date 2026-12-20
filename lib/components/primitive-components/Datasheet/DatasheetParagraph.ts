import { datasheetParagraphProps } from "@tscircuit/props"
import type { DatasheetBlockParagraph } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  assertDatasheetParent,
  type DatasheetBlockContext,
} from "./datasheet-block"
import { inlineRuns } from "./inline"

export class DatasheetParagraph extends PrimitiveComponent<
  typeof datasheetParagraphProps
> {
  static readonly handlesOwnChildren = true

  get config() {
    return { componentName: "datasheet.p", zodProps: datasheetParagraphProps }
  }

  override doInitialAssignNameToUnnamedComponents() {}

  doInitialSourceRender() {
    assertDatasheetParent(this.parent)
  }

  getDatasheetBlock(context: DatasheetBlockContext): DatasheetBlockParagraph {
    const { id, position, details, refs } = context
    details.push(
      ...inlineRuns(
        this._parsedProps.children,
        position.datasheet_document_id,
        id,
        refs,
      ),
    )
    return {
      ...position,
      type: "datasheet_block_paragraph",
      datasheet_block_paragraph_id: id,
      tone: this._parsedProps.tone,
    }
  }
}
