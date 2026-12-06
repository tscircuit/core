import { Children, Fragment, isValidElement, type ReactNode } from "react"
import { datasheetReferenceProps } from "@tscircuit/props"
import type { DatasheetInline } from "circuit-json"
import { DatasheetReference } from "../../../namespaced-elements/datasheet"

export type PendingRef = {
  run: Extract<DatasheetInline, { kind: "ref" }>
  name: string
}
export function inlineRuns(
  children: ReactNode,
  refs: PendingRef[],
): DatasheetInline[] {
  return Children.toArray(children).flatMap((child): DatasheetInline[] => {
    if (typeof child === "string" || typeof child === "number")
      return [{ kind: "plain", text: String(child) }]
    if (!isValidElement<{ children?: ReactNode; href?: string }>(child))
      throw new Error("Unsupported datasheet inline content")
    if (child.type === Fragment) return inlineRuns(child.props.children, refs)
    if (child.type === DatasheetReference) {
      const { to, children: text } = datasheetReferenceProps.parse(child.props)
      const run: PendingRef["run"] = {
        kind: "ref",
        text: text ?? "",
        target_datasheet_block_id: "",
      }
      refs.push({ name: to, run })
      return [run]
    }
    const parts = Children.toArray(child.props.children)
    if (parts.some((p) => typeof p !== "string" && typeof p !== "number"))
      throw new Error("Datasheet inline formatting requires text")
    const text = parts.join("")
    const kind = child.type
    if (kind === "a" && child.props.href)
      return [{ kind: "link", href: child.props.href, text }]
    if (
      kind === "strong" ||
      kind === "em" ||
      kind === "code" ||
      kind === "sub" ||
      kind === "sup"
    )
      return [{ kind, text }]
    throw new Error("Use strong, em, code, sub, sup, a or ds.ref inside ds.p")
  })
}
