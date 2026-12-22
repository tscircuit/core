import type { DatasheetProps } from "@tscircuit/props"
import type { DatasheetBlockRegion } from "circuit-json"
import type { DatasheetBlockPosition } from "./datasheet-block"

/** PDF points from the top left of the page, with X right and Y down. */
export function getDatasheetRegionBlock(
  region: DatasheetProps["region"],
  position: DatasheetBlockPosition,
  id: DatasheetBlockRegion["datasheet_block_region_id"],
): DatasheetBlockRegion {
  return {
    ...position,
    type: "datasheet_block_region",
    datasheet_block_region_id: id,
    min_x: region.minX,
    min_y: region.minY,
    width: region.width,
    height: region.height,
    framed: region.framed,
  }
}
