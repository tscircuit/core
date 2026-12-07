import {
  type CircuitJsonUtilObjects,
  getBoundsOfPcbElements,
} from "@tscircuit/circuit-json-util"
import type { InputObstacle } from "calculate-packing"
import type { AnyCircuitElement, LayerRef } from "circuit-json"
import { applyToPoint, inverse } from "transformation-matrix"
import type { PrimitiveComponent } from "../../../base-components/PrimitiveComponent"
import type { Group } from "../Group"

const SETTLED_POSITION_MODES = new Set([
  "relative_to_group_anchor",
  "relative_to_panel_anchor",
  "packed",
])

const collectDescendantPcbComponentIds = (
  root: PrimitiveComponent,
  ids = new Set<string>(),
): Set<string> => {
  if (root.pcb_component_id) {
    ids.add(root.pcb_component_id)
  }
  for (const child of root.children) {
    collectDescendantPcbComponentIds(child, ids)
  }
  return ids
}

const collectPackManagedPcbComponentIds = (group: Group): Set<string> => {
  let root: PrimitiveComponent = group
  while (root.parent) {
    root = root.parent
  }

  const managedIds = new Set<string>()
  const visit = (node: PrimitiveComponent, insidePackGroup: boolean) => {
    const layoutMode =
      node !== group && typeof (node as Group)._getPcbLayoutMode === "function"
        ? (node as Group)._getPcbLayoutMode()
        : undefined
    const nextInsidePackGroup =
      insidePackGroup || layoutMode === "pack" || layoutMode === "match-adapt"

    if (nextInsidePackGroup && node.pcb_component_id) {
      managedIds.add(node.pcb_component_id)
    }
    for (const child of node.children) {
      visit(child, nextInsidePackGroup)
    }
  }

  visit(root, false)
  return managedIds
}

const getBoundingElementsForComponent = ({
  db,
  pcbComponentId,
  targetLayer,
}: {
  db: CircuitJsonUtilObjects
  pcbComponentId: string
  targetLayer?: LayerRef
}): AnyCircuitElement[] => {
  const matchesTargetLayer = (el: { layer?: LayerRef }) =>
    !targetLayer || !el.layer || el.layer === targetLayer

  const courtyardElements: AnyCircuitElement[] = [
    ...db.pcb_courtyard_rect.list({ pcb_component_id: pcbComponentId }),
    ...db.pcb_courtyard_outline.list({ pcb_component_id: pcbComponentId }),
    ...db.pcb_courtyard_polygon.list({ pcb_component_id: pcbComponentId }),
    ...db.pcb_courtyard_circle.list({ pcb_component_id: pcbComponentId }),
    ...db.pcb_courtyard_pill.list({ pcb_component_id: pcbComponentId }),
  ].filter(matchesTargetLayer)

  const smtPadElements: AnyCircuitElement[] = db.pcb_smtpad
    .list({ pcb_component_id: pcbComponentId })
    .filter(matchesTargetLayer)

  return [...courtyardElements, ...smtPadElements]
}

export type PackBounds = {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

const intersectsPackBounds = ({
  obstacleBounds,
  packBounds,
  margin = 0,
}: {
  obstacleBounds: PackBounds
  packBounds: PackBounds
  margin?: number
}): boolean =>
  obstacleBounds.maxX + margin >= packBounds.minX &&
  obstacleBounds.minX - margin <= packBounds.maxX &&
  obstacleBounds.maxY + margin >= packBounds.minY &&
  obstacleBounds.minY - margin <= packBounds.maxY

/**
 * Extracts obstacles in `group`-local packing coordinates for positioned
 * `pcb_component`s outside `group` on the same PCB layer whose bounds intersect
 * the bounded `pcbPack` region so bounded `pcbPack` groups avoid overlapping
 * fixed external parts.
 */
export const getExternalStaticComponentObstacles = ({
  group,
  db,
  internalPcbComponentIds,
  targetLayer,
  bounds,
  minGap = 0,
}: {
  group: Group
  db: CircuitJsonUtilObjects
  internalPcbComponentIds?: Set<string>
  targetLayer?: LayerRef
  bounds?: PackBounds
  minGap?: number
}): InputObstacle[] => {
  if (!bounds) return []

  const ownedIds =
    internalPcbComponentIds ?? collectDescendantPcbComponentIds(group)
  const packManagedIds = collectPackManagedPcbComponentIds(group)
  const inverseGroupTransform = inverse(
    group._computePcbGlobalTransformBeforeLayout(),
  )

  const obstacles: InputObstacle[] = []

  for (const pcbComponent of db.pcb_component.list()) {
    const { pcb_component_id } = pcbComponent
    if (ownedIds.has(pcb_component_id)) continue
    if (pcbComponent.obstructs_within_bounds === false) continue
    if (
      targetLayer &&
      pcbComponent.layer &&
      pcbComponent.layer !== targetLayer
    ) {
      continue
    }

    const isSettled =
      (pcbComponent.position_mode &&
        SETTLED_POSITION_MODES.has(pcbComponent.position_mode)) ||
      !packManagedIds.has(pcb_component_id)
    if (!isSettled) continue

    const boundingElements = getBoundingElementsForComponent({
      db,
      pcbComponentId: pcb_component_id,
      targetLayer,
    })

    const fallbackElements =
      boundingElements.length > 0 ? boundingElements : [pcbComponent]
    const globalBounds = getBoundsOfPcbElements(fallbackElements)
    if (
      !Number.isFinite(globalBounds.minX) ||
      !Number.isFinite(globalBounds.minY) ||
      !Number.isFinite(globalBounds.maxX) ||
      !Number.isFinite(globalBounds.maxY)
    ) {
      continue
    }

    const localCorners = [
      { x: globalBounds.minX, y: globalBounds.minY },
      { x: globalBounds.minX, y: globalBounds.maxY },
      { x: globalBounds.maxX, y: globalBounds.minY },
      { x: globalBounds.maxX, y: globalBounds.maxY },
    ].map((corner) => applyToPoint(inverseGroupTransform, corner))

    let minX = Number.POSITIVE_INFINITY
    let minY = Number.POSITIVE_INFINITY
    let maxX = Number.NEGATIVE_INFINITY
    let maxY = Number.NEGATIVE_INFINITY
    for (const corner of localCorners) {
      minX = Math.min(minX, corner.x)
      minY = Math.min(minY, corner.y)
      maxX = Math.max(maxX, corner.x)
      maxY = Math.max(maxY, corner.y)
    }

    const width = maxX - minX
    const height = maxY - minY
    if (width <= 0 || height <= 0) continue

    if (
      !intersectsPackBounds({
        obstacleBounds: { minX, minY, maxX, maxY },
        packBounds: bounds,
        margin: minGap,
      })
    ) {
      continue
    }

    obstacles.push({
      obstacleId: `external-static-component-${pcb_component_id}`,
      absoluteCenter: {
        x: (minX + maxX) / 2,
        y: (minY + maxY) / 2,
      },
      width,
      height,
    })
  }

  return obstacles
}
