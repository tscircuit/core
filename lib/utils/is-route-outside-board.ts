import { type Point, point, segment } from "@flatten-js/core"
import type { CircuitJsonUtilObjects } from "@tscircuit/circuit-json-util"
import type { PcbTraceRoutePoint } from "circuit-json"
import { getPcbBoardOutlinePolygon } from "./get-pcb-board-outline-polygon"
import { getRoutePointPositions } from "./pcb-trace-route-point-utils"

/**
 * Check route centerline points in right-handed board-world mm
 * (+X right, +Y up the board, +Z above it).
 */
export const isRouteOutsideBoard = ({
  mergedRoute,
  db,
  pcbBoardId,
}: {
  mergedRoute: PcbTraceRoutePoint[]
  db: CircuitJsonUtilObjects
  pcbBoardId: string
}): boolean => {
  const pcbBoard = db.pcb_board.get(pcbBoardId)

  if (!pcbBoard) return false

  const boardOutlinePolygon = getPcbBoardOutlinePolygon(pcbBoard)

  // A rectangle contains the segment between any two inside points. A custom
  // outline may have a notch between them, so check the whole segment there.
  let previous: Point | undefined
  for (const routePoint of mergedRoute) {
    for (const position of getRoutePointPositions(routePoint)) {
      const current = point(position.x, position.y)
      if (pcbBoard.outline?.length && previous && !previous.equalTo(current)) {
        const step = segment(previous, current)
        // Starting inside, a segment can leave only if it meets an edge.
        if (
          boardOutlinePolygon.edges.search(step.box).length > 0 &&
          !boardOutlinePolygon.contains(step)
        ) {
          return true
        }
      } else if (!boardOutlinePolygon.contains(current)) {
        return true
      }
      previous = current
    }
  }
  return false
}
