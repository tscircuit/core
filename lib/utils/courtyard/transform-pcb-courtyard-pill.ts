import {
  type CircuitJsonUtilObjects,
  repositionPcbComponentTo,
  repositionPcbGroupTo,
  transformPCBElements,
} from "@tscircuit/circuit-json-util"
import type { PackOutput } from "calculate-packing"
import type {
  AnyCircuitElement,
  PcbComponent,
  PcbCourtyardOutline,
  PcbCourtyardPill,
  PcbGroup,
  Point,
  SourceComponentBase,
  SourceGroup,
} from "circuit-json"
import { sampleLocalPillOutline } from "lib/utils/courtyard/sample-local-pill-outline"
import { type Matrix, applyToPoint } from "transformation-matrix"

const QUARTER_TURN_AXIS_EPSILON = 1e-6

/**
 * Transforms a `pcb_courtyard_pill` element between right-handed 2D PCB frames
 * (`+X` right, `+Y` top, `+Z` above the board, units in mm).
 *
 * `pill.center` and sampled contour vertices are points (picking up translation),
 * while linear matrix column `(matrix.a, matrix.b)` transforms the pill's
 * pre-transform `+X` width direction without translation.
 *
 * Because `pcb_courtyard_pill` carries no `ccw_rotation` field:
 * - 0°/180° transforms update `center` in place and preserve `width`/`height`.
 * - 90°/270° transforms update `center` in place and swap `width` and `height`.
 * - Non-quarter-turn transforms sample the pill contour into a counter-clockwise
 *   `pcb_courtyard_outline` record.
 */
export function transformPcbCourtyardPillElement(
  pill: PcbCourtyardPill,
  matrix: Matrix,
): PcbCourtyardPill | PcbCourtyardOutline {
  const preTransformCenterX = pill.center.x
  const preTransformCenterY = pill.center.y
  const clampedRadius = Math.min(
    Math.max(pill.radius, 0),
    pill.width / 2,
    pill.height / 2,
  )
  const transformedCenter = applyToPoint(matrix, {
    x: preTransformCenterX,
    y: preTransformCenterY,
  })

  const axisScale = Math.hypot(matrix.a, matrix.b) || 1

  if (Math.abs(matrix.b) <= QUARTER_TURN_AXIS_EPSILON * axisScale) {
    pill.center = { x: transformedCenter.x, y: transformedCenter.y }
    pill.radius = clampedRadius
    return pill
  }

  if (Math.abs(matrix.a) <= QUARTER_TURN_AXIS_EPSILON * axisScale) {
    const previousWidth = pill.width
    pill.width = pill.height
    pill.height = previousWidth
    pill.center = { x: transformedCenter.x, y: transformedCenter.y }
    pill.radius = clampedRadius
    return pill
  }

  const localOutlineVertices = sampleLocalPillOutline({
    width: pill.width,
    height: pill.height,
    radius: clampedRadius,
  })
  const transformedOutlineVertices = localOutlineVertices.map((localVertex) => {
    const transformedPoint = applyToPoint(matrix, {
      x: preTransformCenterX + localVertex.x,
      y: preTransformCenterY + localVertex.y,
    })
    return {
      x: transformedPoint.x,
      y: transformedPoint.y,
    }
  })
  const linearDeterminant = matrix.a * matrix.d - matrix.b * matrix.c
  if (linearDeterminant < 0) {
    transformedOutlineVertices.reverse()
  }

  return {
    type: "pcb_courtyard_outline",
    pcb_courtyard_outline_id: `${pill.pcb_courtyard_pill_id}_outline`,
    pcb_component_id: pill.pcb_component_id,
    pcb_group_id: pill.pcb_group_id,
    subcircuit_id: pill.subcircuit_id,
    layer: pill.layer,
    outline: transformedOutlineVertices,
  }
}

/**
 * Partitions `pcb_courtyard_pill` records out before delegating remaining PCB
 * elements to `@tscircuit/circuit-json-util`'s `transformPCBElements`, avoiding
 * both stranded pills today and double-transforms if `circuit-json-util` adds
 * `pcb_courtyard_pill` support later.
 *
 * When `db` is provided and an arbitrary-angle matrix converts a pill into a
 * `pcb_courtyard_outline`, replaces the record inside `db` as well.
 */
export function transformPcbElementsWithCourtyardPills(
  elements: AnyCircuitElement[],
  matrix: Matrix,
  db?: CircuitJsonUtilObjects,
): AnyCircuitElement[] {
  if (!elements.some((element) => element.type === "pcb_courtyard_pill")) {
    return transformPCBElements(elements, matrix)
  }

  const otherElements: AnyCircuitElement[] = []
  for (const element of elements) {
    if (element.type !== "pcb_courtyard_pill") {
      otherElements.push(element)
    }
  }
  const transformedOtherElements = transformPCBElements(otherElements, matrix)

  let otherIndex = 0
  return elements.map((element) => {
    if (element.type !== "pcb_courtyard_pill") {
      const nextOther = transformedOtherElements[otherIndex]!
      otherIndex++
      return nextOther
    }

    const transformedCourtyard = transformPcbCourtyardPillElement(
      element,
      matrix,
    )
    if (transformedCourtyard.type === "pcb_courtyard_outline" && db) {
      db.pcb_courtyard_pill.delete(element.pcb_courtyard_pill_id)
      return db.pcb_courtyard_outline.insert({
        pcb_component_id: transformedCourtyard.pcb_component_id,
        pcb_group_id: transformedCourtyard.pcb_group_id,
        subcircuit_id: transformedCourtyard.subcircuit_id,
        layer: transformedCourtyard.layer,
        outline: transformedCourtyard.outline,
      })
    }
    return transformedCourtyard
  })
}

/**
 * Merges `pcb_courtyard_pill` axis-aligned boxes (board-world mm, `+X` right,
 * `+Y` top) into `PackOutput` component courtyard bounds so packing respects
 * pill courtyards even before `calculate-packing` reads `pcb_courtyard_pill`.
 * Idempotent union if `calculate-packing` already included the pill.
 */
export function mergeCourtyardPillBoundsIntoPackOutput(
  packOutput: PackOutput,
  db: CircuitJsonUtilObjects,
): void {
  const courtyardPills = db.pcb_courtyard_pill.list()
  if (courtyardPills.length === 0) return

  const pillsByComponentId = new Map<
    PcbComponent["pcb_component_id"],
    PcbCourtyardPill[]
  >()
  for (const pill of courtyardPills) {
    if (!pill.pcb_component_id) continue
    const existing = pillsByComponentId.get(pill.pcb_component_id)
    if (existing) {
      existing.push(pill)
    } else {
      pillsByComponentId.set(pill.pcb_component_id, [pill])
    }
  }

  for (const packedComponent of packOutput.components) {
    if (!packedComponent.center) continue
    const componentPills = pillsByComponentId.get(packedComponent.componentId)
    if (!componentPills || componentPills.length === 0) continue

    let minX = Infinity
    let minY = Infinity
    let maxX = -Infinity
    let maxY = -Infinity

    if (packedComponent.courtyard) {
      const existingCenterX =
        packedComponent.center.x + packedComponent.courtyard.offsetFromCenter.x
      const existingCenterY =
        packedComponent.center.y + packedComponent.courtyard.offsetFromCenter.y
      minX = Math.min(
        minX,
        existingCenterX - packedComponent.courtyard.width / 2,
      )
      maxX = Math.max(
        maxX,
        existingCenterX + packedComponent.courtyard.width / 2,
      )
      minY = Math.min(
        minY,
        existingCenterY - packedComponent.courtyard.height / 2,
      )
      maxY = Math.max(
        maxY,
        existingCenterY + packedComponent.courtyard.height / 2,
      )
    }

    for (const pill of componentPills) {
      minX = Math.min(minX, pill.center.x - pill.width / 2)
      maxX = Math.max(maxX, pill.center.x + pill.width / 2)
      minY = Math.min(minY, pill.center.y - pill.height / 2)
      maxY = Math.max(maxY, pill.center.y + pill.height / 2)
    }

    packedComponent.courtyard = {
      offsetFromCenter: {
        x: (minX + maxX) / 2 - packedComponent.center.x,
        y: (minY + maxY) / 2 - packedComponent.center.y,
      },
      width: maxX - minX,
      height: maxY - minY,
    }
  }
}

/**
 * Repositions a PCB component in board-world mm (`+X` right, `+Y` top) while
 * keeping any owned `pcb_courtyard_pill` records translated in lockstep if
 * `repositionPcbComponentTo` did not move them.
 */
export function repositionPcbComponentWithCourtyardPills(
  circuitJson: AnyCircuitElement[],
  pcbComponentId: PcbComponent["pcb_component_id"],
  newCenter: Point,
): void {
  const pcbComponent = circuitJson.find(
    (element): element is PcbComponent =>
      element.type === "pcb_component" &&
      element.pcb_component_id === pcbComponentId,
  )
  if (!pcbComponent) return

  const previousComponentCenter = {
    x: pcbComponent.center.x,
    y: pcbComponent.center.y,
  }
  const ownedPillsWithPreviousCenters = circuitJson
    .filter(
      (element): element is PcbCourtyardPill =>
        element.type === "pcb_courtyard_pill" &&
        element.pcb_component_id === pcbComponentId,
    )
    .map((pill) => ({
      pill,
      previousCenter: { x: pill.center.x, y: pill.center.y },
    }))

  repositionPcbComponentTo(circuitJson, pcbComponentId, newCenter)

  const deltaX = pcbComponent.center.x - previousComponentCenter.x
  const deltaY = pcbComponent.center.y - previousComponentCenter.y
  if (deltaX === 0 && deltaY === 0) return

  for (const { pill, previousCenter } of ownedPillsWithPreviousCenters) {
    if (
      pill.center.x === previousCenter.x &&
      pill.center.y === previousCenter.y
    ) {
      pill.center = {
        x: previousCenter.x + deltaX,
        y: previousCenter.y + deltaY,
      }
    }
  }
}

const collectDescendantSourceGroupIds = (
  circuitJson: AnyCircuitElement[],
  rootSourceGroupId: SourceGroup["source_group_id"],
): Set<SourceGroup["source_group_id"]> => {
  const groupIds = new Set<SourceGroup["source_group_id"]>([rootSourceGroupId])
  let added = true
  while (added) {
    added = false
    for (const element of circuitJson) {
      if (
        element.type === "source_group" &&
        element.parent_source_group_id &&
        groupIds.has(element.parent_source_group_id) &&
        !groupIds.has(element.source_group_id)
      ) {
        groupIds.add(element.source_group_id)
        added = true
      }
    }
  }
  return groupIds
}

/**
 * Repositions a PCB group in board-world mm (`+X` right, `+Y` top) while
 * translating descendant `pcb_courtyard_pill` records in lockstep if
 * `repositionPcbGroupTo` left them unmoved.
 */
export function repositionPcbGroupWithCourtyardPills(
  circuitJson: AnyCircuitElement[],
  sourceGroupId: SourceGroup["source_group_id"],
  newCenter: Point,
): void {
  const sourceGroupIds = collectDescendantSourceGroupIds(
    circuitJson,
    sourceGroupId,
  )
  const pcbGroupIds = new Set<PcbGroup["pcb_group_id"]>()
  const sourceComponentIds = new Set<
    SourceComponentBase["source_component_id"]
  >()
  for (const element of circuitJson) {
    if (
      element.type === "pcb_group" &&
      element.source_group_id &&
      sourceGroupIds.has(element.source_group_id)
    ) {
      pcbGroupIds.add(element.pcb_group_id)
    } else if (
      element.type === "source_component" &&
      element.source_group_id &&
      sourceGroupIds.has(element.source_group_id)
    ) {
      sourceComponentIds.add(element.source_component_id)
    }
  }

  const groupPcbComponents = circuitJson.filter(
    (element): element is PcbComponent =>
      element.type === "pcb_component" &&
      ((element.pcb_group_id !== undefined &&
        pcbGroupIds.has(element.pcb_group_id)) ||
        (element.source_component_id !== undefined &&
          sourceComponentIds.has(element.source_component_id))),
  )
  const groupPcbComponentIds = new Set(
    groupPcbComponents.map((component) => component.pcb_component_id),
  )

  const referenceAnchor =
    groupPcbComponents[0] ??
    circuitJson.find(
      (element): element is PcbGroup =>
        element.type === "pcb_group" &&
        element.source_group_id === sourceGroupId,
    )
  const previousAnchorCenter = referenceAnchor
    ? { x: referenceAnchor.center.x, y: referenceAnchor.center.y }
    : null

  const groupPillsWithPreviousCenters = circuitJson
    .filter(
      (element): element is PcbCourtyardPill =>
        element.type === "pcb_courtyard_pill" &&
        (groupPcbComponentIds.has(element.pcb_component_id) ||
          (element.pcb_group_id !== undefined &&
            pcbGroupIds.has(element.pcb_group_id))),
    )
    .map((pill) => ({
      pill,
      previousCenter: { x: pill.center.x, y: pill.center.y },
    }))

  repositionPcbGroupTo(circuitJson, sourceGroupId, newCenter)

  if (!referenceAnchor || !previousAnchorCenter) return
  const deltaX = referenceAnchor.center.x - previousAnchorCenter.x
  const deltaY = referenceAnchor.center.y - previousAnchorCenter.y
  if (deltaX === 0 && deltaY === 0) return

  for (const { pill, previousCenter } of groupPillsWithPreviousCenters) {
    if (
      pill.center.x === previousCenter.x &&
      pill.center.y === previousCenter.y
    ) {
      pill.center = {
        x: previousCenter.x + deltaX,
        y: previousCenter.y + deltaY,
      }
    }
  }
}
