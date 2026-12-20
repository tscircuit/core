import { datasheetDocumentProps } from "@tscircuit/props"
import {
  any_datasheet_block,
  datasheet_document,
  type DatasheetBlock,
} from "circuit-json"
import { getElementId } from "@tscircuit/circuit-json-util"
import { compileDatasheet, type Records } from "./compile"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
type BlockType = DatasheetBlock["type"]
type BlockTables = {
  [T in BlockType]: {
    insert(record: Extract<DatasheetBlock, { type: T }>): unknown
  }
}

// Per-type inserts keep the IDs referenced by other datasheet records.
function insertBlock<T extends BlockType>(
  tables: BlockTables,
  type: T,
  record: Extract<DatasheetBlock, { type: T }>,
) {
  tables[type].insert(record)
}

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
  private blockIds: { type: DatasheetBlock["type"]; id: string }[] = []
  private generation = 0
  private pendingError?: Error
  override doInitialAssignNameToUnnamedComponents() {}
  removeSourceRender() {
    this.generation++
    this.settled = undefined
    this.pendingError = undefined
    const db = this.root!.db
    for (const { type, id } of this.blockIds) db[type].delete(id)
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
        `Duplicate datasheet document "${doc.name ?? doc.part}". Give each ds.document a unique name.`,
      )
    const document = datasheet_document.parse(doc)
    const checked = blocks.map((block) => any_datasheet_block.parse(block))
    this.removeSourceRender()
    db.datasheet_document.insert(document)
    this.documentId = doc.datasheet_document_id
    for (const block of checked) {
      insertBlock(db, block.type, block)
      this.blockIds.push({ type: block.type, id: getElementId(block) })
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
        for (const elements of await Promise.all(
          pending.map((collect) => collect()),
        ))
          records.push(...elements)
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
