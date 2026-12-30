import * as Flatten from "@flatten-js/core"
import { jlcPanelRules } from "@tscircuit/jlcpcb-manufacturing-specs"
import { Polygon, point } from "@flatten-js/core"
import {
  getSegmentIntersection,
  pointToSegmentDistance,
} from "@tscircuit/math-utils"
import type {
  PcbBoard,
  PcbCutout,
  PcbCutoutPolygon,
  PcbCutoutRect,
  PcbHoleCircle,
  Point,
} from "circuit-json"
import { generateContinuousPanelRoutingSlots } from "./generate-continuous-panel-routing-slots"
import {
  type PanelTabMouseBite,
  getPanelMouseBitePositions,
} from "./get-panel-mouse-bite-positions"
import { preservePanelTabBridges } from "./preserve-panel-tab-bridges"

export const DEFAULT_TAB_LENGTH = 5
export const DEFAULT_TAB_WIDTH = 2

export const PANEL_GRID_SPACING = DEFAULT_TAB_WIDTH

/** Boards smaller than this size (mm) get proportionally smaller tabs. */
const TAB_SCALE_REFERENCE_BOARD_SIZE = 20
/** Tabs never shrink below this fraction of the default tab size. */
const MIN_TAB_SCALE = 0.3
/** Mouse-bite drill diameter as a fraction of the tab (router) width. */
const MOUSE_BITE_DIAMETER_TO_TAB_WIDTH = 0.45
/**
 * Material left between adjacent mouse-bite holes, as a fraction of the
 * drill diameter. The former 10% web was only 0.063 mm on a 14 mm board.
 */
const MOUSE_BITE_SPACING_TO_DIAMETER = 0.5
/** Smallest mouse-bite drill (mm): JLCPCB's minimum non-plated hole. */
const MIN_MOUSE_BITE_DIAMETER = jlcPanelRules.min_non_plated_hole_diameter
/**
 * Smallest web (mm) left between adjacent mouse-bite holes: the stronger end
 * of JLCPCB's recommended mouse-bite spacing.
 */
const MIN_MOUSE_BITE_SPACING = jlcPanelRules.recommended_mouse_bite_spacing.max

/** Shrink the requested tab width and length (mm) to suit small boards. */
export function getScaledPanelTabSize({
  minimumBoardDimension,
  tabWidth,
  tabLength,
}: {
  minimumBoardDimension: number
  tabWidth: number
  tabLength: number
}) {
  const scale = Math.max(
    minimumBoardDimension / TAB_SCALE_REFERENCE_BOARD_SIZE,
    MIN_TAB_SCALE,
  )
  return {
    tabWidth: Math.min(tabWidth, DEFAULT_TAB_WIDTH * scale),
    tabLength: Math.min(tabLength, DEFAULT_TAB_LENGTH * scale),
  }
}

/**
 * Mouse-bite drill diameter and the web between holes (mm) for a tab width,
 * never below a drillable minimum when small boards shrink their tabs.
 */
export function getMouseBiteSize({ tabWidth }: { tabWidth: number }) {
  const diameter = Math.max(
    tabWidth * MOUSE_BITE_DIAMETER_TO_TAB_WIDTH,
    MIN_MOUSE_BITE_DIAMETER,
  )
  return {
    diameter,
    spacing: Math.max(
      diameter * MOUSE_BITE_SPACING_TO_DIAMETER,
      MIN_MOUSE_BITE_SPACING,
    ),
  }
}

/** Copper-to-drill clearance (mm) kept around a panel trace crossing a tab. */
const PANEL_TRACE_MOUSE_BITE_CLEARANCE = 0.2

/** A panel trace's straight path between its two pads, in circuit-world mm. */
export interface PanelTraceSegment {
  start: Point
  end: Point
  /** Copper width (mm) the trace is routed at. */
  width: number
}

/** Whether a drill at this circuit-world position keeps every panel trace's clearance. */
export const isDrillClearOfPanelTraces = ({
  position,
  holeDiameter,
  panelTraceSegments,
}: {
  position: Point
  holeDiameter: number
  panelTraceSegments: PanelTraceSegment[]
}): boolean =>
  panelTraceSegments.every(
    ({ start, end, width }) =>
      pointToSegmentDistance(position, start, end) >=
      holeDiameter / 2 + width / 2 + PANEL_TRACE_MOUSE_BITE_CLEARANCE,
  )

interface PanelOptions {
  boardGap: number
  tabWidth: number
  tabLength: number
  mouseBites: boolean
  /** Score each tab along the board edge instead of drilling mouse bites. */
  vScore?: boolean
  /** Panel traces between boards; each tab they cross keeps a drill-free corridor. */
  panelTraceSegments?: PanelTraceSegment[]
}

/**
 * Mouse-bite centers along a tab, as distances (mm) from the edge start,
 * filling the tab span at the drill pitch and centered in it.
 */
const getMouseBiteDistancesAlongTab = ({
  gapStartDist,
  gapEndDist,
  holeDiameter,
  holeAndSpacing,
}: {
  gapStartDist: number
  gapEndDist: number
  holeDiameter: number
  holeAndSpacing: number
}): number[] => {
  const length = gapEndDist - gapStartDist
  if (holeDiameter <= 0 || holeAndSpacing <= 0 || length < holeDiameter)
    return []
  const count = Math.floor((length - holeDiameter) / holeAndSpacing) + 1
  const totalLength =
    count * holeDiameter + (count - 1) * (holeAndSpacing - holeDiameter)
  const firstCenter =
    gapStartDist + (length - totalLength) / 2 + holeDiameter / 2
  return Array.from(
    { length: count },
    (_, index) => firstCenter + index * holeAndSpacing,
  )
}

/**
 * Keeps a tab's drills but opens a drill-free corridor for each trace crossing
 * it. Drills fill the spaces between corridors at the drill pitch; the rest of
 * the tab's drills go outward from the outermost corridors, half on each end,
 * rounded up so both ends match and no drill is dropped. Corridors and
 * distances are mm from the edge start; corridors bound drill centers.
 */
const getMouseBiteDistancesAroundCorridors = ({
  biteCount,
  corridors,
  holeAndSpacing,
}: {
  biteCount: number
  corridors: Array<{ start: number; end: number }>
  holeAndSpacing: number
}): number[] => {
  const merged = corridors
    .toSorted((a, b) => a.start - b.start)
    .reduce<Array<{ start: number; end: number }>>((result, corridor) => {
      const previous = result.at(-1)
      if (previous && corridor.start <= previous.end) {
        previous.end = Math.max(previous.end, corridor.end)
        return result
      }
      return [...result, { ...corridor }]
    }, [])
  const innerDists = merged.slice(1).flatMap((corridor, index) => {
    const spanStart = merged[index]!.end
    const span = corridor.start - spanStart
    const count = Math.floor(span / holeAndSpacing) + 1
    const firstDist = spanStart + (span - (count - 1) * holeAndSpacing) / 2
    return Array.from(
      { length: count },
      (_, dropIndex) => firstDist + dropIndex * holeAndSpacing,
    )
  })
  const countPerEnd = Math.ceil(Math.max(biteCount - innerDists.length, 0) / 2)
  return [
    ...Array.from(
      { length: countPerEnd },
      (_, index) => merged[0]!.start - index * holeAndSpacing,
    ),
    ...innerDists,
    ...Array.from(
      { length: countPerEnd },
      (_, index) => merged.at(-1)!.end + index * holeAndSpacing,
    ),
  ].toSorted((a, b) => a - b)
}

const generateCutoutsAndMousebitesForOutline = (
  outline: Point[],
  options: {
    gapLength: number
    cutoutWidth: number
    mouseBites: boolean
    mouseBiteHoleDiameter: number
    mouseBiteHoleSpacing: number
    vScore: boolean
    panelTraceSegments?: PanelTraceSegment[]
  },
): {
  tabCutouts: (PcbCutoutRect | PcbCutoutPolygon)[]
  mouseBites: PanelTabMouseBite[]
  tabBridges: Point[][]
  vScoreLines: Point[][]
} => {
  const {
    gapLength,
    cutoutWidth,
    mouseBites: useMouseBites,
    mouseBiteHoleDiameter,
    mouseBiteHoleSpacing,
    vScore,
    panelTraceSegments = [],
  } = options

  const tabCutouts: (PcbCutoutRect | PcbCutoutPolygon)[] = []
  const mouseBites: PanelTabMouseBite[] = []
  const tabBridges: Point[][] = []
  const vScoreLines: Point[][] = []

  if (outline.length < 2) {
    return { tabCutouts, mouseBites, tabBridges, vScoreLines }
  }

  if (
    outline.some((position, outlineIndex) => {
      const previousPosition =
        outline[(outlineIndex - 1 + outline.length) % outline.length]!
      const nextPosition = outline[(outlineIndex + 1) % outline.length]!
      const incomingLength = Math.hypot(
        position.x - previousPosition.x,
        position.y - previousPosition.y,
      )
      const segmentLength = Math.hypot(
        nextPosition.x - position.x,
        nextPosition.y - position.y,
      )
      // Smooth short chords are a curve (or subdivided straight edge), not
      // separate usable edges on which to create individual tabs.
      const directionCosine =
        ((position.x - previousPosition.x) * (nextPosition.x - position.x) +
          (position.y - previousPosition.y) * (nextPosition.y - position.y)) /
        (incomingLength * segmentLength)
      return (
        incomingLength > 1e-9 &&
        segmentLength > 1e-9 &&
        segmentLength < gapLength + 2 * cutoutWidth &&
        directionCosine > Math.cos(Math.PI / 12)
      )
    })
  ) {
    if (vScore)
      throw new Error(
        "V-scored panel tabs require straight board edges; curved board outlines cannot be V-scored",
      )
    return {
      ...generateContinuousPanelRoutingSlots(outline, options),
      vScoreLines,
    }
  }

  const outlinePolygon = new Flatten.Polygon(
    outline.map((p) => Flatten.point(p.x, p.y)),
  )

  // Determine winding order. A CCW polygon has its interior to the left of
  // its segments.
  let is_ccw: boolean
  if (outline.length > 2) {
    const p0 = Flatten.point(outline[0]!.x, outline[0]!.y)
    const p1 = Flatten.point(outline[1]!.x, outline[1]!.y)
    const segmentDir = Flatten.vector(p0, p1).normalize()
    const normalToLeft = segmentDir.rotate(Math.PI / 2)
    const midPoint = p0.translate(
      segmentDir.multiply(Flatten.segment(p0, p1).length / 2),
    )
    const testPoint = midPoint.translate(normalToLeft.multiply(0.01))
    is_ccw = outlinePolygon.contains(testPoint)
  } else {
    // Fallback for simple cases, though convexity doesn't really apply
    is_ccw = outlinePolygon.area() > 0
  }

  // Iterate over each segment of the outline
  for (let i = 0; i < outline.length; i++) {
    const p1_ = outline[i]!
    const p2_ = outline[(i + 1) % outline.length]!

    if (!p1_ || !p2_) continue

    const p1 = Flatten.point(p1_.x, p1_.y)
    const p2 = Flatten.point(p2_.x, p2_.y)

    const segment = Flatten.segment(p1, p2)
    const segmentLength = segment.length

    if (segmentLength < 1e-6) continue

    const segmentVec = Flatten.vector(p1, p2)
    const segmentDir = segmentVec.normalize()

    // Determine outward normal
    let normalVec = segmentDir.rotate(Math.PI / 2)
    const midPoint = segment.middle()

    // Check if normal is pointing inwards, and flip if necessary
    const testPoint = midPoint.translate(normalVec.multiply(0.01))
    if (outlinePolygon.contains(testPoint)) {
      normalVec = normalVec.multiply(-1)
    }

    const baseGapLength = Math.min(gapLength, segmentLength * 0.9)
    const holeAndSpacing = mouseBiteHoleDiameter + mouseBiteHoleSpacing
    const baseGapStartDist = (segmentLength - baseGapLength) / 2
    const baseGapEndDist = baseGapStartDist + baseGapLength
    const baseBiteDists = getMouseBiteDistancesAlongTab({
      gapStartDist: baseGapStartDist,
      gapEndDist: baseGapEndDist,
      holeDiameter: mouseBiteHoleDiameter,
      holeAndSpacing,
    })

    // Each panel trace crossing the tab needs a drill-free corridor, sized
    // from its width and crossing angle so the drills keep their clearance
    // perpendicular to the trace. The tab keeps its drills, spreads them
    // around the corridors and grows to cover them.
    const edgeDir = Flatten.vector(p1, p2).normalize()
    const corridors = panelTraceSegments.flatMap(({ start, end, width }) => {
      const crossing = getSegmentIntersection(start, end, p1_, p2_)
      if (!crossing) return []
      const traceDir = Flatten.vector(
        Flatten.point(start.x, start.y),
        Flatten.point(end.x, end.y),
      ).normalize()
      // Use the actual angle: flooring the sine narrows the drill-free
      // corridor and can put drill edges inside shallow-angle trace copper.
      const crossingSine = Math.abs(traceDir.cross(edgeDir))
      const halfWidth =
        (mouseBiteHoleDiameter / 2 +
          width / 2 +
          PANEL_TRACE_MOUSE_BITE_CLEARANCE) /
        crossingSine
      const crossingDist = Flatten.vector(
        p1,
        Flatten.point(crossing.x, crossing.y),
      ).dot(segmentDir)
      return crossingDist + halfWidth >= baseGapStartDist &&
        crossingDist - halfWidth <= baseGapEndDist
        ? [{ start: crossingDist - halfWidth, end: crossingDist + halfWidth }]
        : []
    })
    const isCrossed = corridors.length > 0
    const biteDists = isCrossed
      ? getMouseBiteDistancesAroundCorridors({
          biteCount: baseBiteDists.length,
          corridors,
          holeAndSpacing,
        })
      : baseBiteDists
    // Only a crossed tab grows; others keep their original span.
    const biteMargin = mouseBiteHoleDiameter / 2 + mouseBiteHoleSpacing / 2
    const gapStartDist = !isCrossed
      ? baseGapStartDist
      : Math.max(
          Math.min(
            baseGapStartDist,
            ...biteDists.map((dist) => dist - biteMargin),
          ),
          segmentLength * 0.05,
        )
    const gapEndDist = !isCrossed
      ? baseGapEndDist
      : Math.min(
          Math.max(
            baseGapEndDist,
            ...biteDists.map((dist) => dist + biteMargin),
          ),
          segmentLength * 0.95,
        )
    const effectiveGapLength = gapEndDist - gapStartDist
    if (
      useMouseBites &&
      isCrossed &&
      biteDists.some(
        (biteDistance) =>
          biteDistance - mouseBiteHoleDiameter / 2 < gapStartDist - 1e-6 ||
          biteDistance + mouseBiteHoleDiameter / 2 > gapEndDist + 1e-6,
      )
    )
      throw new Error(
        "Panel trace clearance needs more room for mouse-bite drills along this board edge",
      )

    const extrusion = normalVec.multiply(cutoutWidth)
    const tabStart = p1.translate(segmentDir.multiply(gapStartDist))
    const tabEnd = p1.translate(segmentDir.multiply(gapEndDist))
    const bridgeOutline = [
      tabStart,
      tabEnd,
      // Two overlapping routing bands can occupy the entire board gap.
      // Reach beyond both bands so the bridge joins a neighbor or the web.
      tabEnd.translate(extrusion.multiply(2)),
      tabStart.translate(extrusion.multiply(2)),
    ].map(({ x, y }) => ({ x, y }))
    if (effectiveGapLength > 1e-6) tabBridges.push(bridgeOutline)

    // A V-scored tab is scored along the board edge across the tab span,
    // where mouse bites would otherwise be drilled.
    if (vScore && effectiveGapLength > 1e-6)
      vScoreLines.push([
        { x: tabStart.x, y: tabStart.y },
        { x: tabEnd.x, y: tabEnd.y },
      ])

    // Add mousebites in the gap
    if (useMouseBites) {
      for (const biteDist of biteDists) {
        const pos = p1.translate(segmentDir.multiply(biteDist))
        mouseBites.push({
          boardEdge: { x: pos.x, y: pos.y },
          outwardNormal: normalVec,
          bridgeOutline,
        })
      }
    }

    // Check convexity of start and end points of the segment for corner extension
    const p_prev_ = outline[(i - 1 + outline.length) % outline.length]!
    const p_next_ = outline[(i + 2) % outline.length]!
    let start_ext = 0
    let end_ext = 0

    if (p_prev_ && p_next_) {
      const vec_in_p1 = Flatten.vector(Flatten.point(p_prev_.x, p_prev_.y), p1)
      const p1_cross = vec_in_p1.cross(segmentVec)
      const is_p1_convex = is_ccw ? p1_cross > 1e-9 : p1_cross < -1e-9

      const vec_out_p2 = Flatten.vector(p2, Flatten.point(p_next_.x, p_next_.y))
      const p2_cross = segmentVec.cross(vec_out_p2)
      const is_p2_convex = is_ccw ? p2_cross > 1e-9 : p2_cross < -1e-9

      if (is_p1_convex) {
        let angle = vec_in_p1.angleTo(segmentVec)
        if (angle > Math.PI) angle = 2 * Math.PI - angle
        start_ext = cutoutWidth * Math.tan(angle / 2)
      } else {
        start_ext = 0
      }

      if (is_p2_convex) {
        let angle = segmentVec.angleTo(vec_out_p2)
        if (angle > Math.PI) angle = 2 * Math.PI - angle
        end_ext = cutoutWidth * Math.tan(angle / 2)
      } else {
        end_ext = 0
      }
    }

    // A zero-length gap is a continuous outline route, so emit one cutout for
    // the segment instead of two adjacent cutouts that happen to meet.
    const cutoutParts =
      effectiveGapLength < 1e-6
        ? [{ start: 0 - start_ext, end: segmentLength + end_ext }]
        : [
            { start: 0 - start_ext, end: gapStartDist },
            { start: gapEndDist, end: segmentLength + end_ext },
          ]

    for (const part of cutoutParts) {
      const partLength = part.end - part.start
      if (partLength < 1e-6) continue

      const partCenterAlongSegment = p1.translate(
        segmentDir.multiply(part.start + partLength / 2),
      )
      const center = partCenterAlongSegment.translate(extrusion.multiply(0.5))

      const width = partLength
      const height = cutoutWidth
      const rotationDeg = (segmentDir.slope * 180) / Math.PI

      tabCutouts.push({
        type: "pcb_cutout",
        pcb_cutout_id: "panel_tab_slot",
        shape: "rect",
        center: { x: center.x, y: center.y },
        width,
        height,
        rotation: rotationDeg,
        corner_radius: cutoutWidth / 2,
      })
    }
  }

  return { tabCutouts, mouseBites, tabBridges, vScoreLines }
}

/** Generate slots and breakaway drills from circuit-world board positions in
 * mm: +X right, +Y up, right-handed +Z above. Preserve each tab against all
 * neighboring routing bands, with tabLength along an edge and tabWidth outward. */
export function generatePanelTabsAndMouseBites(
  boards: PcbBoard[],
  options: PanelOptions,
): {
  tabCutouts: PcbCutout[]
  mouseBiteHoles: PcbHoleCircle[]
  vScoreLines: Point[][]
} {
  const finalTabCutouts: (PcbCutoutRect | PcbCutoutPolygon)[] = []
  const allMouseBites: PanelTabMouseBite[] = []
  const tabBridges: Point[][] = []
  const vScoreLines: Point[][] = []

  let {
    tabWidth,
    tabLength,
    mouseBites: useMouseBites,
    vScore = false,
  } = options

  // Scale tab sizes based on board dimensions for small boards
  const boardDimensions: number[] = []

  for (const board of boards) {
    if (board.width && board.height) {
      boardDimensions.push(Math.min(board.width, board.height))
    } else if (board.outline && board.outline.length > 0) {
      const outlinePolygon = new Polygon(
        board.outline.map((p) => point(p.x, p.y)),
      )
      const area: number = Math.abs(outlinePolygon.area() as number)
      if (area > 0) {
        boardDimensions.push(Math.sqrt(area))
      }
    }
  }

  if (boardDimensions.length > 0) {
    ;({ tabWidth, tabLength } = getScaledPanelTabSize({
      minimumBoardDimension: Math.min(...boardDimensions),
      tabWidth,
      tabLength,
    }))
  }

  const processedBoards: PcbBoard[] = boards.map((board) => {
    if (
      (!board.outline || board.outline.length === 0) &&
      board.width &&
      board.height
    ) {
      const w2 = board.width / 2
      const h2 = board.height / 2
      return {
        ...board,
        outline: [
          { x: board.center.x - w2, y: board.center.y - h2 },
          { x: board.center.x + w2, y: board.center.y - h2 },
          { x: board.center.x + w2, y: board.center.y + h2 },
          { x: board.center.x - w2, y: board.center.y + h2 },
        ],
      }
    }
    return board
  })

  const { diameter: mouseBiteDiameter, spacing: mouseBiteSpacing } =
    getMouseBiteSize({ tabWidth })
  for (const board of processedBoards) {
    if (board.outline && board.outline.length > 0) {
      const generated = generateCutoutsAndMousebitesForOutline(board.outline, {
        gapLength: tabLength,
        cutoutWidth: tabWidth,
        mouseBites: useMouseBites,
        mouseBiteHoleDiameter: mouseBiteDiameter,
        mouseBiteHoleSpacing: mouseBiteSpacing,
        vScore,
        panelTraceSegments: options.panelTraceSegments,
      })

      finalTabCutouts.push(...generated.tabCutouts)
      allMouseBites.push(...generated.mouseBites)
      tabBridges.push(...generated.tabBridges)
      vScoreLines.push(...generated.vScoreLines)
    }
  }

  const tabCutouts: PcbCutout[] = preservePanelTabBridges(
    finalTabCutouts,
    tabBridges,
  ).map((tab, index) => ({
    ...tab,
    pcb_cutout_id: `panel_tab_${index}`,
  }))

  let mouseBitePositions: Point[] = []
  if (useMouseBites) {
    mouseBitePositions = getPanelMouseBitePositions({
      mouseBites: allMouseBites,
      routingCutouts: generatePanelOutlineRoutingCutouts(processedBoards, {
        cutoutWidth: tabWidth,
      }),
      minimumDrillPitch: mouseBiteDiameter + mouseBiteSpacing,
      isDrillPositionAllowed: (position) =>
        isDrillClearOfPanelTraces({
          position,
          holeDiameter: mouseBiteDiameter,
          panelTraceSegments: options.panelTraceSegments ?? [],
        }),
    })
  }
  const mouseBiteHoles: PcbHoleCircle[] = mouseBitePositions.map(
    (bite, index) => ({
      type: "pcb_hole",
      pcb_hole_id: `panel_mouse_bite_${index}`,
      hole_shape: "circle",
      hole_diameter: mouseBiteDiameter,
      x: bite.x,
      y: bite.y,
    }),
  )

  return {
    tabCutouts,
    mouseBiteHoles,
    vScoreLines,
  }
}

/**
 * Creates continuous router-slot rectangles outside every board outline.
 *
 * Input and output geometry use circuit-world coordinates in millimeters:
 * +X is right, +Y is top, and every outline entry is a position. The cutouts
 * extend outward from each board edge so the finished board outline is not
 * reduced by the routing width.
 */
export function generatePanelOutlineRoutingCutouts(
  boards: PcbBoard[],
  options: { cutoutWidth: number },
): (PcbCutoutRect | PcbCutoutPolygon)[] {
  const boardsWithOutlines = boards.map((board) => {
    if (
      (!board.outline || board.outline.length === 0) &&
      board.width &&
      board.height
    ) {
      const halfWidth = board.width / 2
      const halfHeight = board.height / 2
      return {
        ...board,
        outline: [
          {
            x: board.center.x - halfWidth,
            y: board.center.y - halfHeight,
          },
          {
            x: board.center.x + halfWidth,
            y: board.center.y - halfHeight,
          },
          {
            x: board.center.x + halfWidth,
            y: board.center.y + halfHeight,
          },
          {
            x: board.center.x - halfWidth,
            y: board.center.y + halfHeight,
          },
        ],
      }
    }
    return board
  })

  const outlineRoutingCutouts = boardsWithOutlines.flatMap((board) => {
    if (!board.outline || board.outline.length === 0) return []

    const { tabCutouts } = generateCutoutsAndMousebitesForOutline(
      board.outline,
      {
        gapLength: 0,
        cutoutWidth: options.cutoutWidth,
        mouseBites: false,
        mouseBiteHoleDiameter: 0,
        mouseBiteHoleSpacing: 0,
        vScore: false,
      },
    )

    return tabCutouts.map((cutout) => ({
      ...cutout,
      pcb_board_id: board.pcb_board_id,
    }))
  })

  return outlineRoutingCutouts.map((cutout, outlineRoutingCutoutIndex) => ({
    ...cutout,
    pcb_cutout_id: `panel_outline_routing_cutout_${outlineRoutingCutoutIndex}`,
  }))
}
