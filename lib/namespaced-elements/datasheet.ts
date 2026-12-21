import type { DatasheetPropsInput } from "@tscircuit/props"
import type { FunctionComponent } from "react"
import { createNamespacedElement } from "./create-namespaced-element"

type DatasheetElement<Tag extends keyof DatasheetPropsInput> =
  FunctionComponent<DatasheetPropsInput[Tag]>

function element<Tag extends keyof DatasheetPropsInput>(
  tag: Tag,
): DatasheetElement<Tag> {
  return createNamespacedElement<DatasheetPropsInput[Tag]>(`datasheet.${tag}`)
}

/** Named reference marker consumed in the context of a paragraph. */
export const DatasheetReference: DatasheetElement<"ref"> = () => {
  throw new Error("Place ds.ref inside ds.p")
}

export const datasheet = {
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
