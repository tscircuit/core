import { datasheetDocumentProps } from "@tscircuit/props"
import { datasheet_block } from "circuit-json"
import { compileDatasheet, type Records } from "./compile"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
export class DatasheetDocumentComponent extends PrimitiveComponent<
  typeof datasheetDocumentProps
> {
  get config() {
    return {
      componentName: "DatasheetDocument",
      zodProps: datasheetDocumentProps,
    }
  }
  private documentId?: string
  private blockIds: string[] = []
  private generation = 0
  private pendingError?: Error
  override doInitialAssignNameToUnnamedComponents() {}
  removeSourceRender() {
    this.generation++
    const db = this.root!.db
    for (const id of this.blockIds) db.datasheet_block.delete(id)
    if (this.documentId) db.datasheet_document.delete(this.documentId)
    this.documentId = undefined
    this.blockIds = []
  }
  private replace(records: Records) {
    const [doc, ...blocks] = records
    const db = this.root!.db
    if (
      this.documentId !== doc.datasheet_document_id &&
      db.datasheet_document.get(doc.datasheet_document_id)
    )
      throw new Error(
        "Duplicate datasheet document: " + doc.datasheet_document_id,
      )
    const checked = blocks.map((block) => datasheet_block.parse(block))
    this.removeSourceRender()
    db.datasheet_document.insert(doc)
    this.documentId = doc.datasheet_document_id
    for (const block of checked) {
      db.datasheet_block.insert(block)
      this.blockIds.push(block.datasheet_block_id)
    }
  }
  private settled?: Records
  doInitialSourceRender() {
    const version = ++this.generation
    const { records, pending } = compileDatasheet(this)
    if (!pending.length) {
      this.replace(records)
      return
    }
    this._queueAsyncEffect("render datasheet schematics", async () => {
      try {
        await Promise.all(
          pending.map(async ({ figure, finish }) => {
            figure.circuit_json = await finish
          }),
        )
        if (this.generation === version) this.settled = records
      } catch (error) {
        if (this.generation === version)
          this.pendingError =
            error instanceof Error ? error : new Error(String(error))
      }
      if (this.generation === version) this._markDirty("SourceRender")
    })
  }
  updateSourceRender() {
    if (this.pendingError) {
      const error = this.pendingError
      this.pendingError = undefined
      throw error
    }
    if (this.settled) {
      const records = this.settled
      this.settled = undefined
      this.replace(records)
    } else this.doInitialSourceRender()
  }
}
