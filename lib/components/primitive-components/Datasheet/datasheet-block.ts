import type { DatasheetProps } from "@tscircuit/props"
import type { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import type {
  DatasheetBlock,
  DatasheetBlockContentsEntry,
  DatasheetBlockGroup,
  DatasheetBlockSchematicElement,
} from "circuit-json"
import type { PendingRef } from "./inline"

export type DatasheetBlockId =
  DatasheetBlockContentsEntry["target_datasheet_block_id"]
export type DatasheetBlockPosition = Pick<
  DatasheetBlockGroup,
  "datasheet_document_id" | "parent_datasheet_block_id" | "order" | "name"
>
export type PendingFigure = () => Promise<DatasheetBlockSchematicElement[]>

/** A block can add detail records such as table rows before the document is committed. */
export interface DatasheetBlockContext {
  id: DatasheetBlockId
  position: DatasheetBlockPosition
  parentLevel: number
  childPosition(
    order: number,
  ): Pick<
    DatasheetBlockContentsEntry,
    "datasheet_document_id" | "parent_datasheet_block_id" | "order"
  >
  details: DatasheetBlock[]
  refs: PendingRef[]
  pending: PendingFigure[]
}

interface IDatasheetBlock extends PrimitiveComponent {
  _parsedProps: DatasheetProps[keyof DatasheetProps]
  getDatasheetBlock(context: DatasheetBlockContext): DatasheetBlock
}

export function isDatasheetBlock(
  component: PrimitiveComponent,
): component is IDatasheetBlock {
  return "getDatasheetBlock" in component
}

export function assertDatasheetParent(parent: PrimitiveComponent | null) {
  if (
    !parent ||
    (parent.componentName !== "DatasheetDocument" && !isDatasheetBlock(parent))
  )
    throw new Error("Place datasheet blocks inside ds.document")
}
