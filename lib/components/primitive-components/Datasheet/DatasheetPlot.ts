import { datasheetPlotProps } from "@tscircuit/props"
import type { DatasheetBlockPlot } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  childPosition,
  getDatasheetBlockPlacement,
  type DatasheetBlockPlacement,
} from "./datasheet-block"
import { resolveAxis } from "./resolve-axis"

export class DatasheetPlot extends PrimitiveComponent<
  typeof datasheetPlotProps
> {
  datasheetBlock: DatasheetBlockPlacement | null = null

  get config() {
    return { componentName: "datasheet.plot", zodProps: datasheetPlotProps }
  }

  override doInitialAssignNameToUnnamedComponents() {}

  private axes?: {
    x: ReturnType<typeof resolveAxis>
    y: ReturnType<typeof resolveAxis>
  }

  doInitialSourceGroupRender() {
    this.parent?._markDirty?.("SourceGroupRender")
    const props = this._parsedProps
    const points = props.series.flatMap((s) => s.points)
    const x = resolveAxis(
      props.xAxis,
      points.map(([x]) => x),
    )
    const y = resolveAxis(
      props.yAxis,
      points.map(([, y]) => y),
    )

    this.axes = { x, y }
  }

  updateSourceGroupRender() {
    this.doInitialSourceGroupRender()
  }

  removeSourceGroupRender() {
    this.parent?._markDirty?.("SourceGroupRender")
  }

  doInitialSourceRender() {
    const { db } = this.root!
    const block = getDatasheetBlockPlacement(this)
    const { id, position, region } = block
    if (region) db.datasheet_block_region.insert(region)

    const props = this._parsedProps
    const { x, y } = this.axes!
    const plot: DatasheetBlockPlot = {
      ...position,
      type: "datasheet_block_plot",
      datasheet_block_plot_id: id,
      caption: props.caption,
      legend: props.legend,
      x_label: x.label,
      x_domain: x.domain,
      x_ticks: x.ticks,
      y_label: y.label,
      y_domain: y.domain,
      y_ticks: y.ticks,
    }
    db.datasheet_block_plot.insert(plot)
    for (const [order, series] of props.series.entries()) {
      const curve = {
        ...childPosition(block, order),
        datasheet_block_plot_series_id: id + "/series/" + order,
        name: series.name,
        x_values: series.points.map(([x]) => x),
        y_values: series.points.map(([, y]) => y),
      }
      db.datasheet_block_plot_series.insert(curve)
    }
  }

  updateSourceRender() {
    this.removeSourceRender()
    this.doInitialSourceRender()
  }

  removeSourceRender() {
    if (!this.datasheetBlock) return
    const { db } = this.root!
    const { id, region } = this.datasheetBlock
    const parent = { parent_datasheet_block_id: id }
    for (const row of db.datasheet_block_plot_series.list(parent))
      db.datasheet_block_plot_series.delete(row.datasheet_block_plot_series_id)
    db.datasheet_block_plot.delete(id)
    if (region)
      db.datasheet_block_region.delete(region.datasheet_block_region_id)
  }
}
