import { datasheetParagraphProps } from "@tscircuit/props"
import type {
  DatasheetBlockParagraph,
  DatasheetBlockTextRun,
} from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  getDatasheetBlockPlacement,
  type DatasheetBlockPlacement,
  type DatasheetTargets,
} from "./datasheet-block"
import { inlineRuns } from "./inline"

export class DatasheetParagraph extends PrimitiveComponent<
  typeof datasheetParagraphProps
> {
  static readonly handlesOwnChildren = true

  datasheetBlock: DatasheetBlockPlacement | null = null
  private runs: DatasheetBlockTextRun[] = []

  resolveReferences(targets: DatasheetTargets) {
    this.runs = inlineRuns(
      this._parsedProps.children,
      getDatasheetBlockPlacement(this),
      targets,
    )
  }

  get config() {
    return { componentName: "datasheet.p", zodProps: datasheetParagraphProps }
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
    const { id, position } = getDatasheetBlockPlacement(this)

    const paragraph: DatasheetBlockParagraph = {
      ...position,
      type: "datasheet_block_paragraph",
      datasheet_block_paragraph_id: id,
      tone: this._parsedProps.tone,
    }
    db.datasheet_block_paragraph.insert(paragraph)
    for (const run of this.runs) db.datasheet_block_text_run.insert(run)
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
    for (const row of db.datasheet_block_text_run.list(parent))
      db.datasheet_block_text_run.delete(row.datasheet_block_text_run_id)
    db.datasheet_block_paragraph.delete(id)
  }
}
