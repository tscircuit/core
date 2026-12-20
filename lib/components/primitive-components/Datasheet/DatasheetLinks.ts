import { datasheetLinksProps } from "@tscircuit/props"
import type { DatasheetBlockLinks } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  assertDatasheetParent,
  type DatasheetBlockContext,
} from "./datasheet-block"

export class DatasheetLinks extends PrimitiveComponent<
  typeof datasheetLinksProps
> {
  get config() {
    return { componentName: "datasheet.links", zodProps: datasheetLinksProps }
  }

  override doInitialAssignNameToUnnamedComponents() {}

  doInitialSourceRender() {
    assertDatasheetParent(this.parent)
  }

  getDatasheetBlock(context: DatasheetBlockContext): DatasheetBlockLinks {
    const { id, position, childPosition, details } = context
    const { items } = this._parsedProps
    items.forEach(([text, href], order) =>
      details.push({
        ...childPosition(order),
        type: "datasheet_block_link",
        datasheet_block_link_id: id + "/link/" + order,
        text,
        href,
      }),
    )
    return {
      ...position,
      type: "datasheet_block_links",
      datasheet_block_links_id: id,
    }
  }
}
