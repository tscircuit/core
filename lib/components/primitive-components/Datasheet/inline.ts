import { Children, Fragment, isValidElement, type ReactNode } from "react"
import { datasheetReferenceProps } from "@tscircuit/props"
import type { DatasheetBlockTextRun } from "circuit-json"
import { DatasheetReference } from "../../../namespaced-elements/datasheet"

export type PendingRef = {
  run: Extract<DatasheetBlockTextRun, { format: "ref" }>
  name: string
}

export function inlineRuns(
  children: ReactNode,
  documentId: string,
  paragraphId: string,
  refs: PendingRef[],
): DatasheetBlockTextRun[] {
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
        const run: PendingRef["run"] = {
          ...position,
          format: "ref",
          text: text ?? "",
          target_datasheet_block_id: "",
        }
        runs.push(run)
        refs.push({ name: to, run })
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
