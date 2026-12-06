import type { DatasheetPropsInput } from "@tscircuit/props"
import { createElement, type ReactNode, type FunctionComponent } from "react"
import { createNamespacedElement } from "./create-namespaced-element"

type Tag = Exclude<keyof DatasheetPropsInput, "document" | "ref" | "pinstate">
function element<K extends Tag>(tag: K, container = false) {
  function Element(props: DatasheetPropsInput[K]) {
    const { region, ...input } = props as DatasheetPropsInput[K] & {
      region?: DatasheetPropsInput["region"]
      children?: ReactNode
    }
    const children = container
      ? (props as { children?: ReactNode }).children
      : undefined
    if (container && "children" in input) delete input.children
    const block = createElement("datasheet.block", { tag, input }, children)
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
export const datasheet: {
  [Tag in keyof DatasheetPropsInput]: FunctionComponent<
    DatasheetPropsInput[Tag]
  >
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
