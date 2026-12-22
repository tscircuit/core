import { datasheetDocumentProps } from "@tscircuit/props"
import type { DatasheetDocument } from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import type { IDatasheetBlock } from "./datasheet-block"
import { resolveDatasheetOutline } from "./resolve-datasheet-outline"

export class DatasheetDocumentComponent extends PrimitiveComponent<
  typeof datasheetDocumentProps
> {
  datasheet_document_id?: DatasheetDocument["datasheet_document_id"]
  private blocks = new Set<IDatasheetBlock>()

  get config() {
    return {
      componentName: "DatasheetDocument",
      zodProps: datasheetDocumentProps,
    }
  }

  override remove(child: PrimitiveComponent) {
    super.remove(child)
    this._markDirty("SourceGroupRender")
  }

  override doInitialAssignNameToUnnamedComponents() {}

  doInitialSourceGroupRender() {
    const { db } = this.root!
    const {
      children: _,
      sectionNumbering,
      paperSize,
      logo,
      source,
      ...meta
    } = this._parsedProps
    const id =
      "datasheet_document_" + encodeURIComponent(meta.name ?? meta.part)
    if (id !== this.datasheet_document_id && db.datasheet_document.get(id))
      throw new Error(
        `Duplicate datasheet document "${meta.name ?? meta.part}". Give each ds.document a unique name.`,
      )

    const blocks = resolveDatasheetOutline(this, id)
    for (const previous of this.blocks) {
      if (!blocks.has(previous)) {
        previous.removeSourceRender()
        previous.datasheetBlock = null
      }
    }
    this.blocks = blocks
    const document: DatasheetDocument = {
      type: "datasheet_document",
      datasheet_document_id: id,
      ...meta,
      logo_src: logo?.src,
      logo_alt: logo?.alt,
      logo_href: logo?.href,
      source_code: source?.code,
      source_edition: source?.edition,
      source_url: source?.url,
      paper_size: paperSize,
      section_numbering: sectionNumbering,
    }
    if (this.datasheet_document_id === id) {
      db.datasheet_document.update(id, document)
      return
    }
    if (this.datasheet_document_id)
      db.datasheet_document.delete(this.datasheet_document_id)
    this.datasheet_document_id =
      db.datasheet_document.insert(document).datasheet_document_id
  }

  override onChildChanged(child: PrimitiveComponent) {
    child._markDirty("SourceGroupRender")
  }

  override onPropsChange() {
    this._markDirty("SourceGroupRender")
  }

  updateSourceGroupRender() {
    this.doInitialSourceGroupRender()
  }

  removeSourceGroupRender() {
    if (!this.datasheet_document_id) return
    for (const block of this.blocks) {
      block.removeSourceRender()
      block.datasheetBlock = null
    }
    this.blocks.clear()
    this.root!.db.datasheet_document.delete(this.datasheet_document_id)
    this.datasheet_document_id = undefined
  }
}
