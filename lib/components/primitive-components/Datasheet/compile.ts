import type { DatasheetProps } from "@tscircuit/props"
import type {
  DatasheetBlock,
  DatasheetBlockContentsEntry,
  DatasheetSchematicElement,
  DatasheetDocument,
} from "circuit-json"
import { InvalidProps } from "../../../errors/InvalidProps"
import { type Block, isDatasheetBlock } from "./blocks"
import type { DatasheetDocumentComponent } from "./DatasheetDocumentComponent"
import { inlineRuns, type PendingRef } from "./inline"
import { resolveAxis } from "./resolve-axis"
import { DatasheetSchematicCircuit } from "./DatasheetSchematicCircuit"

type OutlineEntry = Pick<
  DatasheetBlockContentsEntry,
  "title" | "level" | "number" | "target_datasheet_block_id"
>
export type Records = [DatasheetDocument, ...DatasheetBlock[]]
type PendingFigure = () => Promise<DatasheetBlock[]>
type Position = {
  datasheet_document_id: string
  parent_datasheet_block_id?: string
  order: number
  name?: string
}

function schematicRows(
  documentId: string,
  figureId: string,
  elements: DatasheetSchematicElement[],
): DatasheetBlock[] {
  return elements.map((element, order) => ({
    type: "datasheet_block_schematic_element",
    datasheet_block_schematic_element_id: figureId + "/element/" + order,
    datasheet_document_id: documentId,
    parent_datasheet_block_id: figureId,
    order,
    element,
  }))
}

function regionBlock(
  region: DatasheetProps["region"],
  position: Position,
  id: string,
): DatasheetBlock {
  return {
    ...position,
    type: "datasheet_block_region",
    datasheet_block_region_id: id,
    min_x: region.minX,
    min_y: region.minY,
    width: region.width,
    height: region.height,
    framed: region.framed,
  }
}

function lower(
  { tag, _parsedProps: p }: Block,
  position: Position,
  id: string,
  details: DatasheetBlock[],
  refs: PendingRef[],
  pending: PendingFigure[],
): DatasheetBlock {
  const documentId = position.datasheet_document_id
  const child = (order: number) => ({
    datasheet_document_id: documentId,
    parent_datasheet_block_id: id,
    order,
  })
  switch (tag) {
    case "group":
      return {
        ...position,
        type: "datasheet_block_group",
        datasheet_block_group_id: id,
      }
    case "columns":
      return {
        ...position,
        type: "datasheet_block_columns",
        datasheet_block_columns_id: id,
      }
    case "page": {
      return {
        ...position,
        type: "datasheet_block_page",
        datasheet_block_page_id: id,
        paper_size: p.paperSize,
        running_title: p.runningTitle,
      }
    }
    case "region":
      return regionBlock(p, position, id)
    case "section": {
      return {
        ...position,
        type: "datasheet_block_section",
        datasheet_block_section_id: id,
        title: p.title,
        subtitle: p.subtitle,
        start: p.start,
        level: p.level ?? 1,
        layout: p.layout,
      }
    }
    case "header":
      return {
        ...position,
        type: "datasheet_block_header",
        datasheet_block_header_id: id,
        title: p.title,
      }
    case "contents":
      return {
        ...position,
        type: "datasheet_block_contents",
        datasheet_block_contents_id: id,
        start: p.start,
      }
    case "p": {
      details.push(...inlineRuns(p.children, documentId, id, refs))
      return {
        ...position,
        type: "datasheet_block_paragraph",
        datasheet_block_paragraph_id: id,
        tone: p.tone,
      }
    }
    case "code":
      return {
        ...position,
        type: "datasheet_block_code",
        datasheet_block_code_id: id,
        text: p.children,
      }
    case "links": {
      const { items } = p
      items.forEach(([text, href], order) =>
        details.push({
          ...child(order),
          type: "datasheet_block_link",
          datasheet_block_link_id: id + "/link/" + order,
          text,
          href,
        }),
      )
      return {
        ...position,
        type: "datasheet_block_links",
        datasheet_block_links_id: id,
      }
    }
    case "list": {
      const { items, ordered } = p
      let order = 0
      const add = (text: string, level: 0 | 1) => {
        details.push({
          ...child(order),
          type: "datasheet_block_list_item",
          datasheet_block_list_item_id: id + "/item/" + order,
          text,
          level,
        })
        order++
      }
      for (const item of items) {
        if (typeof item === "string") add(item, 0)
        else {
          add(item.text, 0)
          for (const line of item.items) add(line, 1)
        }
      }
      return {
        ...position,
        type: "datasheet_block_list",
        datasheet_block_list_id: id,
        ordered,
      }
    }
    case "equation": {
      const { alt, latex } = p
      return {
        ...position,
        type: "datasheet_block_equation",
        datasheet_block_equation_id: id,
        alt,
        latex,
      }
    }
    case "table": {
      const titles = new Map(p.rowGroups?.map((g) => [g.start, g.title]))
      p.rows.forEach((cells, order) =>
        details.push({
          ...child(order),
          type: "datasheet_block_table_row",
          datasheet_block_table_row_id: id + "/row/" + order,
          cells,
          group_title: titles.get(order),
        }),
      )
      p.groups?.forEach(({ title, span }, i) =>
        details.push({
          ...child(p.rows.length + i),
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
        columns: p.columns,
        caption: p.caption,
        widths: p.widths,
        merge_columns: p.mergeColumns,
        min_row_height: p.minRowHeight,
        test_conditions: p.testConditions,
        notes: p.notes,
      }
    }
    case "image": {
      const { alt, caption, size, src } = p
      return {
        ...position,
        type: "datasheet_block_image",
        datasheet_block_image_id: id,
        alt,
        caption,
        size,
        src,
      }
    }
    case "schematic": {
      const circuit = new DatasheetSchematicCircuit(p)
      circuit.render()
      if (circuit.isDoneRendering()) {
        details.push(
          ...schematicRows(documentId, id, circuit.collectElements()),
        )
      } else {
        // Wait to start asynchronous collection until references are valid.
        pending.push(async () => {
          await circuit.renderUntilSettled()
          return schematicRows(documentId, id, circuit.collectElements())
        })
      }
      return {
        ...position,
        type: "datasheet_block_schematic",
        datasheet_block_schematic_id: id,
        alt: p.alt,
        caption: p.caption,
        size: p.size,
        aspect_ratio: p.aspectRatio,
        label_weight: p.labelWeight,
        viewport_min_x: p.viewport?.minX,
        viewport_min_y: p.viewport?.minY,
        viewport_max_x: p.viewport?.maxX,
        viewport_max_y: p.viewport?.maxY,
      }
    }
    case "pinout": {
      p.pins.forEach(
        ([pin_number, pin_name, electrical_type, description], order) =>
          details.push({
            ...child(order),
            type: "datasheet_block_pin",
            datasheet_block_pin_id: id + "/pin/" + order,
            pin_number,
            pin_name,
            electrical_type,
            description,
          }),
      )
      return {
        ...position,
        type: "datasheet_block_pinout",
        datasheet_block_pinout_id: id,
        caption: p.caption,
        view: p.view,
        outline: p.outline,
        package_labels: p.packageLabels,
        show_table: p.showTable,
      }
    }
    case "plot": {
      const points = p.series.flatMap((s) => s.points)
      const x = resolveAxis(
        p.xAxis,
        points.map(([x]) => x),
      )
      const y = resolveAxis(
        p.yAxis,
        points.map(([, y]) => y),
      )
      p.series.forEach(({ name, points }, order) =>
        details.push({
          ...child(order),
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
        caption: p.caption,
        legend: p.legend,
        x_label: x.label,
        x_domain: x.domain,
        x_ticks: x.ticks,
        y_label: y.label,
        y_domain: y.domain,
        y_ticks: y.ticks,
      }
    }
  }
}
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
    { id: string; block: DatasheetBlock }
  >()
  const refs: PendingRef[] = []
  const pending: PendingFigure[] = []
  const contents: { id: string; depth: number }[] = []
  const outline: OutlineEntry[] = []
  let blockIndex = 0
  const counters = { table: 0, figure: 0, equation: 0 }
  const sectionPath: number[] = []
  function walk(
    parent: DatasheetDocumentComponent | Block,
    parentLevel: number,
    parentId?: string,
  ) {
    for (const [order, child] of parent.children.entries()) {
      if (!isDatasheetBlock(child)) {
        if (child._parsedProps.error instanceof InvalidProps)
          throw child._parsedProps.error
        throw new Error(`Unexpected ${child.componentName} inside ds.document`)
      }
      const { tag, _parsedProps: input } = child
      const position: Position = {
        datasheet_document_id: id,
        parent_datasheet_block_id: parentId,
        order,
      }
      // The region shorthand emits the same records as an enclosing ds.region.
      if ("region" in input && input.region) {
        const regionId = `${id}/block/${++blockIndex}`
        records.push(regionBlock(input.region, position, regionId))
        position.parent_datasheet_block_id = regionId
        position.order = 0
      }
      blockIndex++
      const { name } = input
      // Slashes delimit encoded segments, even when authors use punctuation
      // in both the document and block names.
      const blockId =
        name === undefined
          ? `${id}/block/${blockIndex}`
          : `${id}/named/${encodeURIComponent(name)}`
      const details: DatasheetBlock[] = []
      const block = lower(
        child,
        { ...position, name },
        blockId,
        details,
        refs,
        pending,
      )
      records.push(block)
      for (const detail of details) records.push(detail)
      if (name !== undefined) {
        if (targets.has(name))
          throw new Error("Duplicate datasheet block name: " + name)
        targets.set(name, { id: blockId, block })
      }
      if (tag === "page" && parent !== owner)
        throw new Error("Place ds.page directly inside ds.document")
      if (tag === "columns" && child.children.length !== 2)
        throw new Error("Place two children inside ds.columns")
      let childLevel = parentLevel
      if (tag === "section" && block.type === "datasheet_block_section") {
        const level = input.level ?? parentLevel + 1
        if (level > sectionPath.length + 1)
          throw new Error("Datasheet section skips a heading level")
        // Nesting supplies the default level. Explicit levels advance the same
        // outline in printed order, including across page and group boundaries.
        sectionPath.length = level
        sectionPath[level - 1] = (sectionPath[level - 1] ?? 0) + 1
        block.level = level
        if (sectionNumbering === "decimal") block.number = sectionPath.join(".")
        outline.push({
          title: block.title,
          target_datasheet_block_id: blockId,
          level,
          number: block.number,
        })
        childLevel = level
      } else if (tag === "contents")
        contents.push({
          id: blockId,
          depth: input.depth,
        })
      else if (
        tag === "table" &&
        block.type === "datasheet_block_table" &&
        block.caption &&
        input.showTableNumber !== false
      )
        block.number = String(++counters.table)
      else if (block.type === "datasheet_block_equation")
        block.number = String(++counters.equation)
      else if (
        "caption" in block &&
        block.type !== "datasheet_block_table" &&
        block.caption &&
        !("numbered" in input && input.numbered === false)
      )
        block.number = String(++counters.figure)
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
