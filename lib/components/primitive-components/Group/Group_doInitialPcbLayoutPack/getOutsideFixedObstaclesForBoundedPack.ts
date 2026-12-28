import type { CircuitJsonUtilObjects } from "@tscircuit/circuit-json-util"
import type { InputObstacle } from "calculate-packing"
import type { LayerRef, PcbComponent, SourceGroup } from "circuit-json"
import type { NormalComponent } from "lib/components/base-components/NormalComponent"
import type { PrimitiveComponent } from "lib/components/base-components/PrimitiveComponent"
import {
  type Matrix,
  applyToPoint,
  compose,
  inverse,
  rotateDEG,
  translate,
} from "transformation-matrix"
import type { Group } from "../Group"

type SourceGroupId = SourceGroup["source_group_id"]
type PcbComponentId = PcbComponent["pcb_component_id"]

interface AxisAlignedBox {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

const normalizeLayer = (layer: string | undefined): LayerRef =>
  (layer ?? "top").toLowerCase() as LayerRef

const isDescendantSourceGroup = (
  db: CircuitJsonUtilObjects,
  candidateGroupId: SourceGroupId | undefined,
  ancestorGroupId: SourceGroupId,
): boolean => {
  let currentGroupId = candidateGroupId
  while (currentGroupId) {
    if (currentGroupId === ancestorGroupId) return true
    currentGroupId = db.source_group.get(currentGroupId)?.parent_source_group_id
  }
  return false
}

const hasPendingFlexLayout = (group: Group): boolean => {
  if (group.renderPhaseStates?.PcbLayout?.initialized) {
    return false
  }
  const pcbChildren = (group.children ?? []).filter(
    (child) =>
      (child as PrimitiveComponent).pcb_component_id ||
      (child as Group).pcb_group_id,
  )
  // Matches Group_doInitialPcbLayoutFlex: flex layout is skipped when any
  // direct PCB child specifies explicit pcbX or pcbY.
  const anyChildHasExplicitPcbPosition = pcbChildren.some((child) => {
    const childProps = (child as PrimitiveComponent)._parsedProps as
      | { pcbX?: number; pcbY?: number }
      | undefined
    return childProps?.pcbX !== undefined || childProps?.pcbY !== undefined
  })
  return !anyChildHasExplicitPcbPosition
}

const isAnchoredInBoardFrame = (
  component: PrimitiveComponent,
  board: PrimitiveComponent,
): boolean => {
  let current: PrimitiveComponent | null | undefined = component
  while (current && current !== board) {
    const parentGroup = current.parent?.getGroup?.() as Group | undefined
    if (parentGroup) {
      const parentLayoutMode = parentGroup._getPcbLayoutMode()
      if (
        parentLayoutMode === "pack" &&
        !(current as NormalComponent).isRelativelyPositioned?.()
      ) {
        return false
      }
      if (
        parentLayoutMode === "grid" &&
        !parentGroup.renderPhaseStates?.PcbLayout?.initialized
      ) {
        return false
      }
      if (parentLayoutMode === "flex" && hasPendingFlexLayout(parentGroup)) {
        return false
      }
    }
    current = parentGroup
  }
  return true
}

const collectAnchoredOutsideNormalComponents = (
  node: PrimitiveComponent,
  excludedGroup: PrimitiveComponent,
  board: PrimitiveComponent,
  result: NormalComponent[],
): void => {
  if (node === excludedGroup) return
  if (node.pcb_component_id && isAnchoredInBoardFrame(node, board)) {
    result.push(node as NormalComponent)
  }
  for (const child of node.children ?? []) {
    collectAnchoredOutsideNormalComponents(child, excludedGroup, board, result)
  }
}

const expandBoxWithPoint = (
  box: AxisAlignedBox | undefined,
  x: number,
  y: number,
): AxisAlignedBox => ({
  minX: box ? Math.min(box.minX, x) : x,
  minY: box ? Math.min(box.minY, y) : y,
  maxX: box ? Math.max(box.maxX, x) : x,
  maxY: box ? Math.max(box.maxY, y) : y,
})

const expandBoxWithRect = (
  box: AxisAlignedBox | undefined,
  cx: number,
  cy: number,
  width: number,
  height: number,
): AxisAlignedBox => {
  const withMin = expandBoxWithPoint(box, cx - width / 2, cy - height / 2)
  return expandBoxWithPoint(withMin, cx + width / 2, cy + height / 2)
}

/**
 * Expands a board-world-frame axis-aligned box (mm, +X right, +Y up) with a
 * rectangle centered at `(cx, cy)` whose local width/height are rotated CCW by
 * `ccwRotationDegrees` (matching `CourtyardRect.doInitialPcbPrimitiveRender`).
 */
const expandBoxWithRotatedRect = (
  box: AxisAlignedBox | undefined,
  cx: number,
  cy: number,
  width: number,
  height: number,
  ccwRotationDegrees = 0,
): AxisAlignedBox => {
  if (!ccwRotationDegrees) {
    return expandBoxWithRect(box, cx, cy, width, height)
  }

  const rectToWorld = compose(translate(cx, cy), rotateDEG(ccwRotationDegrees))
  const localCorners = [
    { x: -width / 2, y: -height / 2 },
    { x: width / 2, y: -height / 2 },
    { x: width / 2, y: height / 2 },
    { x: -width / 2, y: height / 2 },
  ]
  let nextBox = box
  for (const corner of localCorners) {
    const worldPoint = applyToPoint(rectToWorld, corner)
    nextBox = expandBoxWithPoint(nextBox, worldPoint.x, worldPoint.y)
  }
  return nextBox!
}

/**
 * Computes the world-frame (board space, mm, +X right, +Y up) bounding box of
 * a placed PCB component using its courtyard elements when present, falling
 * back to its pads and `pcb_component` body bounds.
 */
const getComponentWorldBounds = (
  db: CircuitJsonUtilObjects,
  pcbComponent: PcbComponent,
): AxisAlignedBox | undefined => {
  const pcbComponentId: PcbComponentId = pcbComponent.pcb_component_id
  let courtyardBox: AxisAlignedBox | undefined

  for (const rect of db.pcb_courtyard_rect.list()) {
    if (rect.pcb_component_id !== pcbComponentId) continue
    courtyardBox = expandBoxWithRotatedRect(
      courtyardBox,
      rect.center.x,
      rect.center.y,
      rect.width,
      rect.height,
      rect.ccw_rotation ?? 0,
    )
  }

  for (const outline of db.pcb_courtyard_outline.list()) {
    if (outline.pcb_component_id !== pcbComponentId) continue
    for (const point of outline.outline) {
      courtyardBox = expandBoxWithPoint(courtyardBox, point.x, point.y)
    }
  }

  for (const circle of db.pcb_courtyard_circle.list()) {
    if (circle.pcb_component_id !== pcbComponentId) continue
    courtyardBox = expandBoxWithRect(
      courtyardBox,
      circle.center.x,
      circle.center.y,
      circle.radius * 2,
      circle.radius * 2,
    )
  }

  for (const polygon of db.pcb_courtyard_polygon.list()) {
    if (polygon.pcb_component_id !== pcbComponentId) continue
    for (const point of polygon.points) {
      courtyardBox = expandBoxWithPoint(courtyardBox, point.x, point.y)
    }
  }

  if (courtyardBox) return courtyardBox

  return expandBoxWithRect(
    undefined,
    pcbComponent.center.x,
    pcbComponent.center.y,
    pcbComponent.width,
    pcbComponent.height,
  )
}

/**
 * Transforms an axis-aligned world-frame box (mm, board space) into
 * group-local packing space via the inverse of the group's pre-layout global
 * transform (`Group._computePcbGlobalTransformBeforeLayout()`).
 */
const transformWorldBoxToGroupLocal = (
  worldBox: AxisAlignedBox,
  worldToGroupLocal: Matrix,
): AxisAlignedBox => {
  const corners = [
    { x: worldBox.minX, y: worldBox.minY },
    { x: worldBox.maxX, y: worldBox.minY },
    { x: worldBox.maxX, y: worldBox.maxY },
    { x: worldBox.minX, y: worldBox.maxY },
  ]
  let localBox: AxisAlignedBox | undefined
  for (const corner of corners) {
    const localPoint = applyToPoint(worldToGroupLocal, corner)
    localBox = expandBoxWithPoint(localBox, localPoint.x, localPoint.y)
  }
  return localBox!
}

const intersectsExpandedBounds = (
  box: AxisAlignedBox,
  bounds: AxisAlignedBox,
  margin: number,
): boolean =>
  box.maxX >= bounds.minX - margin &&
  box.minX <= bounds.maxX + margin &&
  box.maxY >= bounds.minY - margin &&
  box.minY <= bounds.maxY + margin

const toInputObstacle = (
  obstacleId: string,
  localBox: AxisAlignedBox,
): InputObstacle => ({
  obstacleId,
  absoluteCenter: {
    x: (localBox.minX + localBox.maxX) / 2,
    y: (localBox.minY + localBox.maxY) / 2,
  },
  width: localBox.maxX - localBox.minX,
  height: localBox.maxY - localBox.minY,
})

/**
 * Collects obstacles in group-local packing space (mm, +X right, +Y up,
 * centered at the group's pre-layout origin) for already-positioned components
 * outside a bounded explicit `pcbPack` child group on the same board.
 */
export const getOutsideFixedObstaclesForBoundedPack = ({
  group,
  db,
  bounds,
  gapMm,
  targetLayer,
}: {
  group: Group
  db: CircuitJsonUtilObjects
  bounds: AxisAlignedBox
  gapMm: number
  targetLayer: LayerRef | undefined
}): InputObstacle[] => {
  const parentGroup = group.parent?.getGroup?.()
  if (!parentGroup || !group.source_group_id) return []

  const board = (group._getBoard?.() ?? group.root) as
    | PrimitiveComponent
    | null
    | undefined
  if (!board || board === group) return []
  if (!isAnchoredInBoardFrame(group, board)) {
    return []
  }

  // Matches applyPackOutput's group-local -> board world transform
  // (`group._computePcbGlobalTransformBeforeLayout()`).
  const worldToGroupLocal = inverse(
    group._computePcbGlobalTransformBeforeLayout(),
  )

  const outsideComponents: NormalComponent[] = []
  collectAnchoredOutsideNormalComponents(board, group, board, outsideComponents)

  const obstacles: InputObstacle[] = []
  const seenPcbComponentIds = new Set<PcbComponentId>()

  for (const outsideComp of outsideComponents) {
    const pcbComponentId = outsideComp.pcb_component_id as
      | PcbComponentId
      | undefined
    if (!pcbComponentId || seenPcbComponentIds.has(pcbComponentId)) continue
    seenPcbComponentIds.add(pcbComponentId)

    const pcbComponent = db.pcb_component.get(pcbComponentId)
    if (!pcbComponent || pcbComponent.obstructs_within_bounds === false) {
      continue
    }

    const sourceComponent = db.source_component.get(
      pcbComponent.source_component_id,
    )
    if (
      isDescendantSourceGroup(
        db,
        sourceComponent?.source_group_id,
        group.source_group_id,
      )
    ) {
      continue
    }

    const componentLayer = normalizeLayer(pcbComponent.layer)
    if (!targetLayer || componentLayer === targetLayer) {
      const worldBox = getComponentWorldBounds(db, pcbComponent)
      if (!worldBox) continue
      const localBox = transformWorldBoxToGroupLocal(
        worldBox,
        worldToGroupLocal,
      )
      if (intersectsExpandedBounds(localBox, bounds, gapMm)) {
        obstacles.push(
          toInputObstacle(`outside_fixed_${pcbComponentId}`, localBox),
        )
      }
      continue
    }

    // Opposite-side outside components still occupy targetLayer through their
    // plated through-holes.
    for (const platedHole of db.pcb_plated_hole.list()) {
      if (platedHole.pcb_component_id !== pcbComponentId) continue
      if (!platedHole.layers?.includes(targetLayer)) continue

      const width =
        "rect_pad_width" in platedHole &&
        typeof platedHole.rect_pad_width === "number"
          ? platedHole.rect_pad_width
          : "outer_width" in platedHole &&
              typeof platedHole.outer_width === "number"
            ? platedHole.outer_width
            : "outer_diameter" in platedHole &&
                typeof platedHole.outer_diameter === "number"
              ? platedHole.outer_diameter
              : 0
      const height =
        "rect_pad_height" in platedHole &&
        typeof platedHole.rect_pad_height === "number"
          ? platedHole.rect_pad_height
          : "outer_height" in platedHole &&
              typeof platedHole.outer_height === "number"
            ? platedHole.outer_height
            : "outer_diameter" in platedHole &&
                typeof platedHole.outer_diameter === "number"
              ? platedHole.outer_diameter
              : 0
      if (width <= 0 || height <= 0) continue

      const holeRotation =
        "ccw_rotation" in platedHole &&
        typeof platedHole.ccw_rotation === "number"
          ? platedHole.ccw_rotation
          : "rect_ccw_rotation" in platedHole &&
              typeof platedHole.rect_ccw_rotation === "number"
            ? platedHole.rect_ccw_rotation
            : 0
      const holeWorldBox = expandBoxWithRotatedRect(
        undefined,
        platedHole.x,
        platedHole.y,
        width,
        height,
        holeRotation,
      )
      const holeLocalBox = transformWorldBoxToGroupLocal(
        holeWorldBox,
        worldToGroupLocal,
      )
      if (intersectsExpandedBounds(holeLocalBox, bounds, gapMm)) {
        obstacles.push(
          toInputObstacle(
            `outside_cross_layer_${targetLayer}_${platedHole.pcb_plated_hole_id}`,
            holeLocalBox,
          ),
        )
      }
    }
  }

  return obstacles
}
