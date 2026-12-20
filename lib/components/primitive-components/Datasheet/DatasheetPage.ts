import { datasheetPageProps } from "@tscircuit/props"
import type { DatasheetBlockPage } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import type { DatasheetBlockContext } from "./datasheet-block"

export class DatasheetPage extends PrimitiveComponent<
  typeof datasheetPageProps
> {
  get config() {
    return { componentName: "datasheet.page", zodProps: datasheetPageProps }
  }

  override doInitialAssignNameToUnnamedComponents() {}

  doInitialSourceRender() {
    if (this.parent?.componentName !== "DatasheetDocument")
      throw new Error("Place ds.page directly inside ds.document")
  }

  getDatasheetBlock(context: DatasheetBlockContext): DatasheetBlockPage {
    const { id, position } = context
    const props = this._parsedProps
    return {
      ...position,
      type: "datasheet_block_page",
      datasheet_block_page_id: id,
      paper_size: props.paperSize,
      running_title: props.runningTitle,
    }
  }
}
