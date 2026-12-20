import { datasheetPlotProps } from "@tscircuit/props"
import type { DatasheetBlockPlot } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  assertDatasheetParent,
  type DatasheetBlockContext,
} from "./datasheet-block"
import { resolveAxis } from "./resolve-axis"

export class DatasheetPlot extends PrimitiveComponent<
  typeof datasheetPlotProps
> {
  get config() {
    return { componentName: "datasheet.plot", zodProps: datasheetPlotProps }
  }

  override doInitialAssignNameToUnnamedComponents() {}

  doInitialSourceRender() {
    assertDatasheetParent(this.parent)
  }

  getDatasheetBlock(context: DatasheetBlockContext): DatasheetBlockPlot {
    const { id, position, childPosition, details } = context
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
    props.series.forEach(({ name, points }, order) =>
      details.push({
        ...childPosition(order),
        type: "datasheet_block_plot_series",
        datasheet_block_plot_series_id: id + "/series/" + order,
        name,
        x_values: points.map(([x]) => x),
        y_values: points.map(([, y]) => y),
      }),
    )
    return {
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
  }
}
