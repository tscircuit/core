import { Children, Fragment, isValidElement, type ReactNode } from "react"
import { datasheetReferenceProps } from "@tscircuit/props"
import type { DatasheetBlockTextRun } from "circuit-json"
import { DatasheetReference } from "../../../namespaced-elements/datasheet"
import type {
  DatasheetBlockPlacement,
  DatasheetTargets,
} from "./datasheet-block"

export function inlineRuns(
  children: ReactNode,
  block: DatasheetBlockPlacement,
  targets: DatasheetTargets,
): DatasheetBlockTextRun[] {
  const {
    id: paragraphId,
    position: { datasheet_document_id: documentId },
  } = block
  const runs: DatasheetBlockTextRun[] = []
  function visit(nodes: ReactNode) {
    for (const child of Children.toArray(nodes)) {
      const position = {
        type: "datasheet_block_text_run" as const,
        datasheet_block_text_run_id: paragraphId + "/text/" + runs.length,
        datasheet_document_id: documentId,
        parent_datasheet_block_id: paragraphId,
        order: runs.length,
      }
      if (typeof child === "string" || typeof child === "number") {
        runs.push({ ...position, format: "plain", text: String(child) })
        continue
      }
      if (!isValidElement<{ children?: ReactNode; href?: string }>(child))
        throw new Error("Unsupported datasheet inline content")
      if (child.type === Fragment) {
        visit(child.props.children)
        continue
      }
      if (child.type === DatasheetReference) {
        const { to, children: text } = datasheetReferenceProps.parse(
          child.props,
        )
        const target = targets.get(to)
        if (!target) throw new Error("Unknown datasheet reference: " + to)
        if (!target.label)
          throw new Error(
            "A datasheet reference must target a section, figure, table or equation",
          )
        runs.push({
          ...position,
          format: "ref",
          text: text || target.label,
          target_datasheet_block_id: target.id,
        })
        continue
      }
      const parts = Children.toArray(child.props.children)
      if (parts.some((p) => typeof p !== "string" && typeof p !== "number"))
        throw new Error("Datasheet inline formatting requires text")
      const text = parts.join("")
      const format = child.type
      if (format === "a" && child.props.href)
        runs.push({ ...position, format: "link", href: child.props.href, text })
      else if (
        format === "strong" ||
        format === "em" ||
        format === "code" ||
        format === "sub" ||
        format === "sup"
      )
        runs.push({ ...position, format, text })
      else
        throw new Error(
          "Use strong, em, code, sub, sup, a or ds.ref inside ds.p",
        )
    }
  }
  visit(children)
  return runs
}
