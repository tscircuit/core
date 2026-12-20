import { datasheetProps } from "@tscircuit/props"
import { z } from "zod"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import { DatasheetDocumentComponent } from "./DatasheetDocumentComponent"

function block<Tag extends keyof typeof datasheetProps>(tag: Tag) {
  return z.object({ tag: z.literal(tag), input: datasheetProps[tag] })
}

const blockProps = z.discriminatedUnion("tag", [
  block("page"),
  block("region"),
  block("section"),
  block("header"),
  block("group"),
  block("columns"),
  block("contents"),
  block("p"),
  block("code"),
  block("list"),
  block("links"),
  block("equation"),
  block("table"),
  block("image"),
  block("schematic"),
  block("plot"),
  block("pinout"),
])

export class DatasheetBlockComponent extends PrimitiveComponent<
  typeof blockProps
> {
  get config() {
    return { componentName: "DatasheetBlock", zodProps: blockProps }
  }
  override doInitialAssignNameToUnnamedComponents() {}
  doInitialSourceRender() {
    if (
      !(
        this.parent instanceof DatasheetDocumentComponent ||
        this.parent instanceof DatasheetBlockComponent
      )
    )
      throw new Error("Place datasheet blocks inside ds.document")
  }
}
