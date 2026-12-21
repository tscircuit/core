import type { DatasheetDocument } from "circuit-json"
import { InvalidProps } from "../../../errors/InvalidProps"
import type { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import type { DatasheetDocumentComponent } from "./DatasheetDocumentComponent"
import {
  isDatasheetBlock,
  type DatasheetBlockId,
  type DatasheetBlockPosition,
  type DatasheetHeading,
  type DatasheetTargets,
  type IDatasheetBlock,
} from "./datasheet-block"
import { getDatasheetRegionBlock } from "./get-datasheet-region-block"
import { DatasheetContents } from "./DatasheetContents"
import { DatasheetEquation } from "./DatasheetEquation"
import { DatasheetImage } from "./DatasheetImage"
import { DatasheetParagraph } from "./DatasheetParagraph"
import { DatasheetPinout } from "./DatasheetPinout"
import { DatasheetPlot } from "./DatasheetPlot"
import { DatasheetSchematic } from "./DatasheetSchematic"
import { DatasheetSection } from "./DatasheetSection"
import { DatasheetTable } from "./DatasheetTable"

// Core renders children first. Resolve the outline in reading order before
// SourceRender so a block can link to its parent or to a later sibling.
export function resolveDatasheetOutline(
  document: DatasheetDocumentComponent,
  documentId: DatasheetDocument["datasheet_document_id"],
) {
  const blocks = new Set<IDatasheetBlock>()
  const targets: DatasheetTargets = new Map()
  const headings: DatasheetHeading[] = []
  const sectionPath: number[] = []
  const counters = { block: 0, table: 0, figure: 0, equation: 0 }

  function walk(
    parent: PrimitiveComponent,
    parentLevel: number,
    parentId?: DatasheetBlockId,
  ) {
    for (const [order, block] of parent.children.entries()) {
      if (block.shouldBeRemoved) continue
      if (!isDatasheetBlock(block)) {
        if (block._parsedProps.error instanceof InvalidProps)
          throw block._parsedProps.error
        throw new Error(`Unexpected ${block.componentName} inside ds.document`)
      }
      const props = block._parsedProps
      const position: DatasheetBlockPosition = {
        datasheet_document_id: documentId,
        parent_datasheet_block_id: parentId,
        order,
      }
      // The shorthand occupies the same position as an enclosing ds.region.
      const region =
        "region" in props && props.region
          ? getDatasheetRegionBlock(
              props.region,
              position,
              `${documentId}/block/${++counters.block}`,
            )
          : undefined
      if (region) {
        position.parent_datasheet_block_id = region.datasheet_block_region_id
        position.order = 0
      }
      const name = "name" in props ? props.name : undefined
      position.name = name
      counters.block++
      const id =
        name === undefined
          ? `${documentId}/block/${counters.block}`
          : `${documentId}/named/${encodeURIComponent(name)}`

      let label: string | undefined
      let level = parentLevel
      if (block instanceof DatasheetSection) {
        const { title } = block._parsedProps
        level = block._parsedProps.level ?? parentLevel + 1
        if (level > sectionPath.length + 1)
          throw new Error("Datasheet section skips a heading level")
        if (level > 5)
          throw new Error(
            "Datasheet sections support at most five heading levels",
          )
        if (block.level !== level) block._markDirty("SourceRender")
        block.level = level
        sectionPath.length = level
        sectionPath[level - 1] = (sectionPath[level - 1] ?? 0) + 1
        if (document._parsedProps.sectionNumbering === "decimal")
          position.number = sectionPath.join(".")
        label = position.number ? "Section " + position.number : title
        headings.push({
          title,
          level,
          target_datasheet_block_id: id,
          number: position.number,
        })
      } else if (block instanceof DatasheetTable) {
        const { caption, showTableNumber } = block._parsedProps
        if (caption && showTableNumber !== false)
          position.number = String(++counters.table)
        label = position.number
          ? "Table " + position.number
          : (caption ?? "Table")
      } else if (block instanceof DatasheetEquation) {
        position.number = String(++counters.equation)
        label = "Equation " + position.number
      } else if (
        block instanceof DatasheetImage ||
        block instanceof DatasheetSchematic ||
        block instanceof DatasheetPinout ||
        block instanceof DatasheetPlot
      ) {
        const figure = block._parsedProps
        if (
          figure.caption &&
          !("numbered" in figure && figure.numbered === false)
        )
          position.number = String(++counters.figure)
        label = position.number
          ? "Figure " + position.number
          : figure.caption || ("alt" in figure && figure.alt) || "Figure"
      }
      if (name !== undefined) {
        if (targets.has(name))
          throw new Error("Duplicate datasheet block name: " + name)
        targets.set(name, { id, label })
      }
      const previous = block.datasheetBlock
      // Release the old keys before reassigning an ID, for example on rename.
      if (
        previous &&
        (previous.id !== id ||
          previous.region?.datasheet_block_region_id !==
            region?.datasheet_block_region_id)
      )
        block.removeSourceRender()
      block.datasheetBlock = { id, position, region }
      if (
        previous?.id !== id ||
        previous.position.number !== position.number ||
        previous.position.order !== position.order ||
        previous.region?.order !== region?.order ||
        previous.region?.parent_datasheet_block_id !==
          region?.parent_datasheet_block_id ||
        previous.position.parent_datasheet_block_id !==
          position.parent_datasheet_block_id
      )
        block._markDirty("SourceRender")
      blocks.add(block)
      walk(block, level, id)
    }
  }
  walk(document, 0)
  for (const block of blocks) {
    if (block instanceof DatasheetContents) {
      block.headings = headings
      block._markDirty("SourceRender")
    }
    if (block instanceof DatasheetParagraph) {
      block.resolveReferences(targets)
      block._markDirty("SourceRender")
    }
  }
  return blocks
}
