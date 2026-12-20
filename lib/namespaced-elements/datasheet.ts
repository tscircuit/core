import type { DatasheetPropsInput } from "@tscircuit/props"
import type { FunctionComponent } from "react"
import type { BlockTag } from "../components/primitive-components/Datasheet/blocks"
import { createNamespacedElement } from "./create-namespaced-element"

function element<Tag extends keyof DatasheetPropsInput>(tag: Tag) {
  return createNamespacedElement<DatasheetPropsInput[Tag]>(`datasheet.${tag}`)
}

/** Named reference marker consumed in the context of a paragraph. */
export function DatasheetReference(_props: DatasheetPropsInput["ref"]): never {
  throw new Error("Place ds.ref inside ds.p")
}

type DatasheetTag = BlockTag | "document" | "ref" | "pinstate"

export const datasheet: {
  [Tag in DatasheetTag]: FunctionComponent<DatasheetPropsInput[Tag]>
} = {
  document: element("document"),
  page: element("page"),
  region: element("region"),
  section: element("section"),
  header: element("header"),
  group: element("group"),
  columns: element("columns"),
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
  pinstate: element("pinstate"),
  plot: element("plot"),
  pinout: element("pinout"),
}
