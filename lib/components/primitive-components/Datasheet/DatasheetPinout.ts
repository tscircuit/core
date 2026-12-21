import { datasheetPinoutProps } from "@tscircuit/props"
import type { DatasheetBlockPinout } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  childPosition,
  getDatasheetBlockPlacement,
  type DatasheetBlockPlacement,
} from "./datasheet-block"

export class DatasheetPinout extends PrimitiveComponent<
  typeof datasheetPinoutProps
> {
  datasheetBlock: DatasheetBlockPlacement | null = null

  get config() {
    return { componentName: "datasheet.pinout", zodProps: datasheetPinoutProps }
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
    const block = getDatasheetBlockPlacement(this)
    const { id, position } = block

    const props = this._parsedProps
    const pinout: DatasheetBlockPinout = {
      ...position,
      type: "datasheet_block_pinout",
      datasheet_block_pinout_id: id,
      caption: props.caption,
      view: props.view,
      outline: props.outline,
      package_labels: props.packageLabels,
      show_table: props.showTable,
    }
    db.datasheet_block_pinout.insert(pinout)
    for (const [
      order,
      [pin_number, pin_name, electrical_type, description],
    ] of props.pins.entries()) {
      const pin = {
        ...childPosition(block, order),
        datasheet_block_pin_id: id + "/pin/" + order,
        pin_number,
        pin_name,
        electrical_type,
        description,
      }
      db.datasheet_block_pin.insert(pin)
    }
  }

  updateSourceRender() {
    this.removeSourceRender()
    this.doInitialSourceRender()
  }

  removeSourceRender() {
    if (!this.datasheetBlock) return
    const { db } = this.root!
    const { id } = this.datasheetBlock
    const parent = { parent_datasheet_block_id: id }
    for (const row of db.datasheet_block_pin.list(parent))
      db.datasheet_block_pin.delete(row.datasheet_block_pin_id)
    db.datasheet_block_pinout.delete(id)
  }
}
