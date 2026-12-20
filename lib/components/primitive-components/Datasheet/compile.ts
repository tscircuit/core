import type {
  DatasheetBlock,
  DatasheetBlockContentsEntry,
  DatasheetDocument,
} from "circuit-json"
import { InvalidProps } from "../../../errors/InvalidProps"
import type { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import type { DatasheetDocumentComponent } from "./DatasheetDocumentComponent"
import type { PendingRef } from "./inline"
import {
  isDatasheetBlock,
  type DatasheetBlockId,
  type DatasheetBlockPosition,
  type PendingFigure,
} from "./datasheet-block"
import { getDatasheetRegionBlock } from "./get-datasheet-region-block"
import { DatasheetContents } from "./DatasheetContents"
import { DatasheetTable } from "./DatasheetTable"

type OutlineEntry = Pick<
  DatasheetBlockContentsEntry,
  "title" | "level" | "number" | "target_datasheet_block_id"
>
export type Records = [DatasheetDocument, ...DatasheetBlock[]]

function referenceLabel(block: DatasheetBlock) {
  switch (block.type) {
    case "datasheet_block_section":
      return block.number ? "Section " + block.number : block.title
    case "datasheet_block_table":
      return block.number ? "Table " + block.number : (block.caption ?? "Table")
    case "datasheet_block_equation":
      return "Equation " + block.number
    case "datasheet_block_image":
    case "datasheet_block_schematic":
    case "datasheet_block_pinout":
    case "datasheet_block_plot":
      return block.number
        ? "Figure " + block.number
        : block.caption || ("alt" in block && block.alt) || "Figure"
    default:
      throw new Error(
        "A datasheet reference must target a section, figure, table or equation",
      )
  }
}

export function compileDatasheet(owner: DatasheetDocumentComponent) {
  const {
    children: _,
    sectionNumbering,
    paperSize,
    logo,
    source,
    ...meta
  } = owner._parsedProps
  const id = "datasheet_document_" + encodeURIComponent(meta.name ?? meta.part)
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
  const records: Records = [document]
  const targets = new Map<
    PendingRef["name"],
    { id: DatasheetBlockId; block: DatasheetBlock }
  >()
  const refs: PendingRef[] = []
  const pending: PendingFigure[] = []
  const contents: { id: DatasheetBlockId; depth: number }[] = []
  const outline: OutlineEntry[] = []
  let blockIndex = 0
  const counters = { table: 0, figure: 0, equation: 0 }
  const sectionPath: number[] = []
  function walk(
    parent: PrimitiveComponent,
    parentLevel: number,
    parentId?: DatasheetBlockId,
  ) {
    for (const [order, child] of parent.children.entries()) {
      if (!isDatasheetBlock(child)) {
        if (child._parsedProps.error instanceof InvalidProps)
          throw child._parsedProps.error
        throw new Error(`Unexpected ${child.componentName} inside ds.document`)
      }
      const input = child._parsedProps
      const position: DatasheetBlockPosition = {
        datasheet_document_id: id,
        parent_datasheet_block_id: parentId,
        order,
      }
      // The region shorthand emits the same records as an enclosing ds.region.
      if ("region" in input && input.region) {
        const regionId = `${id}/block/${++blockIndex}`
        records.push(getDatasheetRegionBlock(input.region, position, regionId))
        position.parent_datasheet_block_id = regionId
        position.order = 0
      }
      blockIndex++
      const name = "name" in input ? input.name : undefined
      // Slashes delimit encoded segments, even when authors use punctuation
      // in both the document and block names.
      const blockId =
        name === undefined
          ? `${id}/block/${blockIndex}`
          : `${id}/named/${encodeURIComponent(name)}`
      const details: DatasheetBlock[] = []
      const block = child.getDatasheetBlock({
        id: blockId,
        position: { ...position, name },
        parentLevel,
        childPosition: (order) => ({
          datasheet_document_id: id,
          parent_datasheet_block_id: blockId,
          order,
        }),
        details,
        refs,
        pending,
      })
      records.push(block)
      for (const detail of details) records.push(detail)
      if (name !== undefined) {
        if (targets.has(name))
          throw new Error("Duplicate datasheet block name: " + name)
        targets.set(name, { id: blockId, block })
      }
      let childLevel = parentLevel
      if (block.type === "datasheet_block_section") {
        const { level } = block
        if (level > sectionPath.length + 1)
          throw new Error("Datasheet section skips a heading level")
        // Nesting supplies the default level. Explicit levels advance the same
        // outline in printed order, including across page and group boundaries.
        sectionPath.length = level
        sectionPath[level - 1] = (sectionPath[level - 1] ?? 0) + 1
        if (sectionNumbering === "decimal") block.number = sectionPath.join(".")
        outline.push({
          title: block.title,
          target_datasheet_block_id: blockId,
          level,
          number: block.number,
        })
        childLevel = level
      } else if (child instanceof DatasheetContents) {
        contents.push({ id: blockId, depth: child._parsedProps.depth })
      } else if (block.type === "datasheet_block_table") {
        if (
          block.caption &&
          child instanceof DatasheetTable &&
          child._parsedProps.showTableNumber !== false
        ) {
          block.number = String(++counters.table)
        }
      } else if (block.type === "datasheet_block_equation") {
        block.number = String(++counters.equation)
      } else if (
        "caption" in block &&
        block.caption &&
        !("numbered" in input && input.numbered === false)
      ) {
        block.number = String(++counters.figure)
      }
      if (child.children.length) walk(child, childLevel, blockId)
    }
  }
  walk(owner, 0)
  for (const c of contents)
    outline
      .filter((e) => e.level <= c.depth)
      .forEach((entry, order) =>
        records.push({
          type: "datasheet_block_contents_entry",
          datasheet_block_contents_entry_id: c.id + "/entry/" + order,
          datasheet_document_id: id,
          parent_datasheet_block_id: c.id,
          order,
          ...entry,
        }),
      )
  for (const { run, name } of refs) {
    const target = targets.get(name)
    if (!target) throw new Error("Unknown datasheet reference: " + name)
    run.target_datasheet_block_id = target.id
    const label = referenceLabel(target.block)
    if (!run.text) run.text = label
  }
  return { records, pending }
}
