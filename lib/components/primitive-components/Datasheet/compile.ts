import { datasheetProps } from "@tscircuit/props"
import type {
  DatasheetBlock,
  DatasheetContent,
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
type Outline = Extract<DatasheetContent, { kind: "contents" }>
type Figure = Extract<DatasheetContent, { kind: "schematic" }>
export type Records = [DatasheetDocument, ...DatasheetBlock[]]
export type PendingFigure = {
  figure: Figure
  finish: Promise<Figure["circuit_json"]>
}

function lower(
  tag: AuthoredTag,
  input: unknown,
  refs: PendingRef[],
  pending: PendingFigure[],
): DatasheetContent {
  switch (tag) {
    case "group":
    case "columns":
      datasheetProps[tag].parse(input)
      return { kind: tag }
    case "page": {
      const p = datasheetProps.page.parse(input)
      return {
        kind: tag,
        paper_size: p.paperSize,
        running_title: p.runningTitle,
      }
    }
    case "region": {
      const p = datasheetProps.region.parse(input)
      return {
        kind: tag,
        bounds: {
          min_x: p.minX,
          min_y: p.minY,
          width: p.width,
          height: p.height,
          framed: p.framed,
        },
      }
    }
    case "section": {
      const p = datasheetProps.section.parse(input)
      return {
        kind: tag,
        title: p.title,
        subtitle: p.subtitle,
        start: p.start,
        level: p.level ?? 1,
        layout: p.layout,
      }
    }
    case "header":
      return { kind: tag, title: datasheetProps.header.parse(input).title }
    case "contents":
      return {
        kind: tag,
        entries: [],
        start: datasheetProps.contents.parse(input).start,
      }
    case "p": {
      const p = datasheetProps.p.parse(input)
      return {
        kind: "paragraph",
        tone: p.tone,
        runs: inlineRuns(p.children, refs),
      }
    }
    case "code":
      return { kind: tag, text: datasheetProps.code.parse(input).children }
    case "list": {
      const { items, ordered } = datasheetProps.list.parse(input)
      return { kind: tag, items, ordered }
    }
    case "links":
      return { kind: tag, items: datasheetProps.links.parse(input).items }
    case "equation": {
      const { alt, latex } = datasheetProps.equation.parse(input)
      return { kind: tag, alt, latex }
    }
    case "table": {
      const p = datasheetProps.table.parse(input)
      return {
        kind: tag,
        rows: p.rows,
        columns: p.columns,
        caption: p.caption,
        groups: p.groups,
        row_groups: p.rowGroups,
        widths: p.widths,
        merge_columns: p.mergeColumns,
        min_row_height: p.minRowHeight,
        test_conditions: p.testConditions,
        notes: p.notes,
      }
    }
    case "image": {
      const { alt, caption, size, src } = datasheetProps.image.parse(input)
      return { kind: tag, alt, caption, size, src }
    }
    case "schematic":
      return renderFigure(datasheetProps.schematic.parse(input), pending)
    case "pinout": {
      const p = datasheetProps.pinout.parse(input)
      return {
        kind: tag,
        pins: p.pins,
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
      return {
        kind: tag,
        caption: p.caption,
        legend: p.legend,
        series: p.series,
        x_axis: resolveAxis(
          p.xAxis,
          points.map(([x]) => x),
        ),
        y_axis: resolveAxis(
          p.yAxis,
          points.map(([, y]) => y),
        ),
      }
    }
  }
}
function referenceLabel(b: DatasheetBlock) {
  const c = b.content
  if (c.kind === "section") return b.number ? "Section " + b.number : c.title
  if (c.kind === "table")
    return b.number ? "Table " + b.number : (c.caption ?? "Table")
  if (c.kind === "equation") return "Equation " + b.number
  if (["image", "schematic", "pinout", "plot"].includes(c.kind))
    return b.number
      ? "Figure " + b.number
      : ("caption" in c && c.caption) || ("alt" in c && c.alt) || "Figure"
  throw new Error(
    "A datasheet reference must target a section, figure, table or equation",
  )
}
export function compileDatasheet(owner: DatasheetDocumentComponent) {
  const {
    children: _,
    sectionNumbering,
    paperSize,
    ...meta
  } = owner._parsedProps
  const id = "datasheet_document_" + encodeURIComponent(meta.name ?? meta.part)
  const document: DatasheetDocument = {
    type: "datasheet_document",
    datasheet_document_id: id,
    ...meta,
    paper_size: paperSize,
    section_numbering: sectionNumbering,
  }
  const records: Records = [document]
  const targets = new Map<string, DatasheetBlock>(),
    refs: PendingRef[] = [],
    pending: PendingFigure[] = []
  const contents: { content: Outline; depth: number }[] = [],
    outline: Outline["entries"] = []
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
      const content = lower(tag, input, refs, pending)
      const { name } = input
      const suffix =
        name === undefined
          ? "block-" + records.length
          : "named-" + encodeURIComponent(name)
      const block: DatasheetBlock = {
        type: "datasheet_block",
        datasheet_document_id: id,
        datasheet_block_id: id + "-" + suffix,
        parent_datasheet_block_id: parentId,
        order,
        content,
        name,
      }
      records.push(block)
      if (name !== undefined) {
        if (targets.has(name))
          throw new Error("Duplicate datasheet block name: " + name)
        targets.set(name, block)
      }
      if (tag === "page" && parent !== owner)
        throw new Error("Place ds.page directly inside ds.document")
      if (tag === "columns" && child.children.length !== 2)
        throw new Error("Place two children inside ds.columns")
      let childScope = scope
      if (content.kind === "section") {
        const level = input.level ?? scope.prefix.length + 1
        if (level > previous.length + 1)
          throw new Error("Datasheet section skips a heading level")
        const path =
          input.level === undefined
            ? [...scope.prefix, ++scope.next]
            : [...previous.slice(0, level - 1), (previous[level - 1] ?? 0) + 1]
        if (level === scope.prefix.length + 1) scope.next = path[level - 1]!
        previous = path
        content.level = level
        if (sectionNumbering === "decimal") block.number = path.join(".")
        outline.push({
          title: content.title,
          target_datasheet_block_id: block.datasheet_block_id,
          level,
          number: block.number,
        })
        childScope = { prefix: path, next: 0 }
      } else if (content.kind === "contents")
        contents.push({
          content,
          depth: datasheetProps.contents.parse(input).depth,
        })
      else if (
        content.kind === "table" &&
        content.caption &&
        input.showTableNumber !== false
      )
        block.number = String(++counters.table)
      else if (content.kind === "equation")
        block.number = String(++counters.equation)
      else if (
        "caption" in content &&
        content.kind !== "table" &&
        content.caption &&
        input.numbered !== false
      )
        block.number = String(++counters.figure)
      if (child.children.length)
        walk(child, childScope, block.datasheet_block_id)
    }
  }
  walk(owner, { prefix: [], next: 0 })
  for (const c of contents)
    c.content.entries = outline.filter((e) => e.level <= c.depth)
  for (const { run, name } of refs) {
    const target = targets.get(name)
    if (!target) throw new Error("Unknown datasheet reference: " + name)
    run.target_datasheet_block_id = target.datasheet_block_id
    if (!run.text) run.text = referenceLabel(target)
  }
  return { records, pending }
}
