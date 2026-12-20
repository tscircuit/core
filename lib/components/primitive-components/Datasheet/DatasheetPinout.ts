import { datasheetPinoutProps } from "@tscircuit/props"
import type { DatasheetBlockPinout } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  assertDatasheetParent,
  type DatasheetBlockContext,
} from "./datasheet-block"

export class DatasheetPinout extends PrimitiveComponent<
  typeof datasheetPinoutProps
> {
  get config() {
    return { componentName: "datasheet.pinout", zodProps: datasheetPinoutProps }
  }

  override doInitialAssignNameToUnnamedComponents() {}

  doInitialSourceRender() {
    assertDatasheetParent(this.parent)
  }

  getDatasheetBlock(context: DatasheetBlockContext): DatasheetBlockPinout {
    const { id, position, childPosition, details } = context
    const props = this._parsedProps
    props.pins.forEach(
      ([pin_number, pin_name, electrical_type, description], order) =>
        details.push({
          ...childPosition(order),
          type: "datasheet_block_pin",
          datasheet_block_pin_id: id + "/pin/" + order,
          pin_number,
          pin_name,
          electrical_type,
          description,
        }),
    )
    return {
      ...position,
      type: "datasheet_block_pinout",
      datasheet_block_pinout_id: id,
      caption: props.caption,
      view: props.view,
      outline: props.outline,
      package_labels: props.packageLabels,
      show_table: props.showTable,
    }
  }
}
