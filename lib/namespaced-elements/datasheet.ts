import type { DatasheetPropsInput } from "@tscircuit/props"
import { createElement, type ReactNode, type FunctionComponent } from "react"
import type { DatasheetBlockTag } from "../components/primitive-components/Datasheet/compile"
import { createNamespacedElement } from "./create-namespaced-element"

function element<K extends DatasheetBlockTag>(tag: K, container = false) {
  function Element({
    region,
    children,
    ...props
  }: DatasheetPropsInput[K] & {
    region?: DatasheetPropsInput["region"]
    children?: ReactNode
  }) {
    // Container children become Core components. Inline text and schematic JSX
    // stay with their block until the document compiles them in its own scope.
    const block = container
      ? createElement("datasheet.block", { tag, input: props }, children)
      : createElement("datasheet.block", { tag, input: { ...props, children } })
    return region
      ? createElement(
          "datasheet.block",
          { tag: "region", input: region },
          block,
        )
      : block
  }
  Element.displayName = "datasheet." + tag
  return Element
}
/** Named reference marker consumed in the context of a paragraph. */
export function DatasheetReference(_props: DatasheetPropsInput["ref"]): never {
  throw new Error("Place ds.ref inside ds.p")
}
type DatasheetTag = DatasheetBlockTag | "document" | "ref" | "pinstate"
export const datasheet: {
  [Tag in DatasheetTag]: FunctionComponent<DatasheetPropsInput[Tag]>
} = {
  document:
    createNamespacedElement<DatasheetPropsInput["document"]>(
      "datasheet.document",
    ),
  page: element("page", true),
  region: element("region", true),
  section: element("section", true),
  header: element("header", true),
  group: element("group", true),
  columns: element("columns", true),
  contents: element("contents"),
  p: element("p"),
  ref: DatasheetReference,
  code: element("code"),
  list: element("list"),
  links: element("links"),
  equation: element("equation"),
  table: element("table"),
  image: element("image"),
  schematic: element("schematic"),
  pinstate:
    createNamespacedElement<DatasheetPropsInput["pinstate"]>(
      "datasheet.pinstate",
    ),
  plot: element("plot"),
  pinout: element("pinout"),
}
