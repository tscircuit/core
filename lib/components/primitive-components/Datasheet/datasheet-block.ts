import type { DatasheetProps } from "@tscircuit/props"
import type {
  DatasheetBlockContentsEntry,
  DatasheetBlockGroup,
  DatasheetBlockRegion,
} from "circuit-json"
import type { PrimitiveComponent } from "../../base-components/PrimitiveComponent"

export type DatasheetBlockId =
  DatasheetBlockContentsEntry["target_datasheet_block_id"]
export type DatasheetBlockPosition = Pick<
  DatasheetBlockGroup,
  | "datasheet_document_id"
  | "parent_datasheet_block_id"
  | "order"
  | "name"
  | "number"
>
export type DatasheetHeading = Pick<
  DatasheetBlockContentsEntry,
  "title" | "level" | "number" | "target_datasheet_block_id"
>
export type DatasheetTargets = Map<
  DatasheetProps["ref"]["to"],
  { id: DatasheetBlockId; label?: string }
>

export interface DatasheetBlockPlacement {
  id: DatasheetBlockId
  position: DatasheetBlockPosition
  region?: DatasheetBlockRegion
}

export interface IDatasheetBlock extends PrimitiveComponent {
  _parsedProps: DatasheetProps[keyof DatasheetProps]
  datasheetBlock: DatasheetBlockPlacement | null
  removeSourceRender(): void
}

export function isDatasheetBlock(
  component: PrimitiveComponent,
): component is IDatasheetBlock {
  return "datasheetBlock" in component
}

export function getDatasheetBlockPlacement(block: IDatasheetBlock) {
  if (!block.datasheetBlock)
    throw new Error("Place datasheet blocks inside ds.document")
  return block.datasheetBlock
}

export function childPosition(block: DatasheetBlockPlacement, order: number) {
  return {
    datasheet_document_id: block.position.datasheet_document_id,
    parent_datasheet_block_id: block.id,
    order,
  }
}
