import { datasheetTableProps } from "@tscircuit/props"
import type { DatasheetBlockTable } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  childPosition,
  getDatasheetBlockPlacement,
  type DatasheetBlockPlacement,
} from "./datasheet-block"

export class DatasheetTable extends PrimitiveComponent<
  typeof datasheetTableProps
> {
  datasheetBlock: DatasheetBlockPlacement | null = null

  get config() {
    return { componentName: "datasheet.table", zodProps: datasheetTableProps }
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
    const table: DatasheetBlockTable = {
      ...position,
      type: "datasheet_block_table",
      datasheet_block_table_id: id,
      columns: props.columns,
      caption: props.caption,
      widths: props.widths,
      merge_columns: props.mergeColumns,
      min_row_height: props.minRowHeight,
      test_conditions: props.testConditions,
      notes: props.notes,
    }
    db.datasheet_block_table.insert(table)
    const titles = new Map(props.rowGroups?.map((g) => [g.start, g.title]))
    for (const [order, cells] of props.rows.entries()) {
      const row = {
        ...childPosition(block, order),
        datasheet_block_table_row_id: id + "/row/" + order,
        cells,
        group_title: titles.get(order),
      }
      db.datasheet_block_table_row.insert(row)
    }
    for (const [i, { title, span }] of (props.groups ?? []).entries()) {
      const group = {
        ...childPosition(block, props.rows.length + i),
        datasheet_block_table_column_group_id: id + "/group/" + i,
        title,
        span,
      }
      db.datasheet_block_table_column_group.insert(group)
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
    for (const row of db.datasheet_block_table_row.list(parent))
      db.datasheet_block_table_row.delete(row.datasheet_block_table_row_id)
    for (const group of db.datasheet_block_table_column_group.list(parent))
      db.datasheet_block_table_column_group.delete(
        group.datasheet_block_table_column_group_id,
      )
    db.datasheet_block_table.delete(id)
  }
}
