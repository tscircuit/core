import { datasheetTableProps } from "@tscircuit/props"
import type { DatasheetBlockTable } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  assertDatasheetParent,
  type DatasheetBlockContext,
} from "./datasheet-block"

export class DatasheetTable extends PrimitiveComponent<
  typeof datasheetTableProps
> {
  get config() {
    return { componentName: "datasheet.table", zodProps: datasheetTableProps }
  }

  override doInitialAssignNameToUnnamedComponents() {}

  doInitialSourceRender() {
    assertDatasheetParent(this.parent)
  }

  getDatasheetBlock(context: DatasheetBlockContext): DatasheetBlockTable {
    const { id, position, childPosition, details } = context
    const props = this._parsedProps
    const titles = new Map(props.rowGroups?.map((g) => [g.start, g.title]))
    props.rows.forEach((cells, order) =>
      details.push({
        ...childPosition(order),
        type: "datasheet_block_table_row",
        datasheet_block_table_row_id: id + "/row/" + order,
        cells,
        group_title: titles.get(order),
      }),
    )
    props.groups?.forEach(({ title, span }, i) =>
      details.push({
        ...childPosition(props.rows.length + i),
        type: "datasheet_block_table_column_group",
        datasheet_block_table_column_group_id: id + "/group/" + i,
        title,
        span,
      }),
    )
    return {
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
  }
}
