import { z } from "zod"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import { DatasheetDocumentComponent } from "./DatasheetDocumentComponent"
const input = z
  .object({
    name: z.string().trim().min(1).optional(),
    level: z.number().int().optional(),
    numbered: z.boolean().optional(),
    showTableNumber: z.boolean().optional(),
  })
  .passthrough()
const blockProps = z.object({
  tag: z.enum([
    "page",
    "region",
    "section",
    "header",
    "group",
    "columns",
    "contents",
    "p",
    "code",
    "list",
    "links",
    "equation",
    "table",
    "image",
    "schematic",
    "plot",
    "pinout",
  ]),
  input,
})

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
