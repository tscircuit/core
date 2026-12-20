import type { DatasheetPropsInput } from "@tscircuit/props"
import type { Catalogue } from "../../../fiber/catalogue"
import type { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import { DatasheetBlockComponent } from "./DatasheetBlockComponent"

const blockTags = [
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
] as const satisfies readonly (keyof DatasheetPropsInput)[]

export type BlockTag = (typeof blockTags)[number]
export type Block = {
  [Tag in BlockTag]: DatasheetBlockComponent<Tag>
}[BlockTag]

export function isDatasheetBlock(child: PrimitiveComponent): child is Block {
  return child instanceof DatasheetBlockComponent
}

export const datasheetBlocks: Catalogue = {}
for (const tag of blockTags) {
  class BlockComponent extends DatasheetBlockComponent<typeof tag> {
    // Paragraphs, code and schematic figures interpret their own children.
    // Only containers mount their nested components in the document tree.
    static readonly handlesOwnChildren =
      tag === "p" || tag === "code" || tag === "schematic"

    get tag() {
      return tag
    }
  }
  datasheetBlocks[`datasheet.${tag}`] = BlockComponent
}
