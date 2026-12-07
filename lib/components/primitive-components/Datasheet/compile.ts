import { datasheetProps } from "@tscircuit/props"
import type {
  DatasheetBlock,
  DatasheetBlockContentsEntry,
  DatasheetSchematicElement,
  DatasheetDocument,
} from "circuit-json"
import { DatasheetBlockComponent } from "./DatasheetBlockComponent"
import type { DatasheetDocumentComponent } from "./DatasheetDocumentComponent"
import { inlineRuns, type PendingRef } from "./inline"
import { resolveAxis } from "./resolve-axis"
import { renderFigure } from "./schematic"

type AuthoredTag = Exclude<
  keyof typeof datasheetProps,
  "document" | "ref" | "pinstate"
>
type OutlineEntry = Pick<
  DatasheetBlockContentsEntry,
  "title" | "level" | "number" | "target_datasheet_block_id"
>
export type Records = [DatasheetDocument, ...DatasheetBlock[]]
type PendingFigure = Promise<DatasheetBlock[]>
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
function lower(
  tag: AuthoredTag,
  input: unknown,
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
      datasheetProps.group.parse(input)
      return {
        ...position,
        type: "datasheet_block_group",
        datasheet_block_group_id: id,
      }
    case "columns":
      datasheetProps.columns.parse(input)
      return {
        ...position,
        type: "datasheet_block_columns",
        datasheet_block_columns_id: id,
      }
    case "page": {
      const p = datasheetProps.page.parse(input)
      return {
        ...position,
        type: "datasheet_block_page",
        datasheet_block_page_id: id,
        paper_size: p.paperSize,
        running_title: p.runningTitle,
      }
    }
    case "region": {
      const p = datasheetProps.region.parse(input)
      return {
        ...position,
        type: "datasheet_block_region",
        datasheet_block_region_id: id,
        min_x: p.minX,
        min_y: p.minY,
        width: p.width,
        height: p.height,
        framed: p.framed,
      }
    }
    case "section": {
      const p = datasheetProps.section.parse(input)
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
        title: datasheetProps.header.parse(input).title,
      }
    case "contents":
      return {
        ...position,
        type: "datasheet_block_contents",
        datasheet_block_contents_id: id,
        start: datasheetProps.contents.parse(input).start,
      }
    case "p": {
      const p = datasheetProps.p.parse(input)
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
        text: datasheetProps.code.parse(input).children,
      }
    case "links": {
      const { items } = datasheetProps.links.parse(input)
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
      const { items, ordered } = datasheetProps.list.parse(input)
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
      const { alt, latex } = datasheetProps.equation.parse(input)
      return {
        ...position,
        type: "datasheet_block_equation",
        datasheet_block_equation_id: id,
        alt,
        latex,
      }
    }
    case "table": {
      const p = datasheetProps.table.parse(input)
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
      const { alt, caption, size, src } = datasheetProps.image.parse(input)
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
      const p = datasheetProps.schematic.parse(input)
      const result = renderFigure(p)
      if (result instanceof Promise)
        pending.push(
          result.then((elements) => schematicRows(documentId, id, elements)),
        )
      else details.push(...schematicRows(documentId, id, result))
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
      const p = datasheetProps.pinout.parse(input)
      p.pins.forEach(
        ([pin_number, pin_name, electrical_type, description], order) =>
          details.push({
            ...child(order),
            type: "datasheet_block_pin",
            datasheet_block_pin_id: id + "/pin/" + pin_number,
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
      const p = datasheetProps.plot.parse(input)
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
  const targets = new Map<string, { id: string; block: DatasheetBlock }>(),
    refs: PendingRef[] = [],
    pending: PendingFigure[] = []
  const contents: { id: string; depth: number }[] = [],
    outline: OutlineEntry[] = []
  let blockIndex = 0
  const counters = { table: 0, figure: 0, equation: 0 }
  let previous: number[] = []
  type SectionScope = { prefix: number[]; next: number }
  function walk(
    parent: DatasheetDocumentComponent | DatasheetBlockComponent,
    scope: SectionScope,
    parentId?: string,
  ) {
    for (const [order, child] of parent.children.entries()) {
      if (!(child instanceof DatasheetBlockComponent))
        throw new Error(`Unexpected ${child.componentName} inside ds.document`)
      const { tag, input } = child._parsedProps
      blockIndex++
      const { name } = input
      const suffix =
        name === undefined
          ? "block-" + blockIndex
          : "named-" + encodeURIComponent(name)
      const blockId = id + "-" + suffix
      const details: DatasheetBlock[] = []
      const block = lower(
        tag,
        input,
        {
          datasheet_document_id: id,
          parent_datasheet_block_id: parentId,
          order,
          name,
        },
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
      let childScope = scope
      if (block.type === "datasheet_block_section") {
        const level = input.level ?? scope.prefix.length + 1
        if (level > previous.length + 1)
          throw new Error("Datasheet section skips a heading level")
        const path =
          input.level === undefined
            ? [...scope.prefix, ++scope.next]
            : [...previous.slice(0, level - 1), (previous[level - 1] ?? 0) + 1]
        if (level === scope.prefix.length + 1) scope.next = path[level - 1]!
        previous = path
        block.level = level
        if (sectionNumbering === "decimal") block.number = path.join(".")
        outline.push({
          title: block.title,
          target_datasheet_block_id: blockId,
          level,
          number: block.number,
        })
        childScope = { prefix: path, next: 0 }
      } else if (block.type === "datasheet_block_contents")
        contents.push({
          id: blockId,
          depth: datasheetProps.contents.parse(input).depth,
        })
      else if (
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
        input.numbered !== false
      )
        block.number = String(++counters.figure)
      if (child.children.length) walk(child, childScope, blockId)
    }
  }
  walk(owner, { prefix: [], next: 0 })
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
    if (!run.text) run.text = referenceLabel(target.block)
  }
  return { records, pending }
}
