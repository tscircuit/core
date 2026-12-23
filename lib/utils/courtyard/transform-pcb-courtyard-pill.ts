// Temporary pcb_courtyard_pill transform adapters until @tscircuit/circuit-json-util#344 is published.
import {
  type CircuitJsonUtilObjects,
  buildSubtree,
  findBoundsAndCenter,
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
  Point,
  SourceGroup,
} from "circuit-json"
import { sampleLocalPillOutline } from "lib/utils/courtyard/sample-local-pill-outline"
import { type Matrix, applyToPoint } from "transformation-matrix"

const QUARTER_TURN_AXIS_EPSILON = 1e-6

/**
 * Transforms a `pcb_courtyard_pill` element between right-handed 2D PCB frames
 * (`+X` right, `+Y` top, `+Z` above the board, units in mm). `pill.center` and
 * contour vertices are points; `(matrix.a, matrix.b)` transforms the `+X` width
 * direction without translation. Non-quarter-turn angles return a sampled
 * counter-clockwise `pcb_courtyard_outline` for stateless element-array callers.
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

  const transformedOutlineVertices = sampleLocalPillOutline({
    width: pill.width,
    height: pill.height,
    radius: clampedRadius,
  }).map((localVertex) => {
    const transformedPoint = applyToPoint(matrix, {
      x: preTransformCenterX + localVertex.x,
      y: preTransformCenterY + localVertex.y,
    })
    return { x: transformedPoint.x, y: transformedPoint.y }
  })
  if (matrix.a * matrix.d - matrix.b * matrix.c < 0) {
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
 * elements to `transformPCBElements`, preventing double-transforms once
 * `@tscircuit/circuit-json-util` adds native `pcb_courtyard_pill` handling.
 */
export function transformPcbElementsWithCourtyardPills(
  elements: AnyCircuitElement[],
  matrix: Matrix,
): AnyCircuitElement[] {
  if (!elements.some((element) => element.type === "pcb_courtyard_pill")) {
    return transformPCBElements(elements, matrix)
  }

  const nonPillElements = elements.filter(
    (element) => element.type !== "pcb_courtyard_pill",
  )
  const transformedNonPillElements = transformPCBElements(
    nonPillElements,
    matrix,
  )

  let nonPillIndex = 0
  return elements.map((element) =>
    element.type === "pcb_courtyard_pill"
      ? transformPcbCourtyardPillElement(element, matrix)
      : transformedNonPillElements[nonPillIndex++]!,
  )
}

/**
 * Unions `pcb_courtyard_pill` axis-aligned boxes (board-world mm, `+X` right,
 * `+Y` top) into `PackOutput` component courtyards until `calculate-packing`
 * reads `pcb_courtyard_pill` directly.
 */
export function mergeCourtyardPillBoundsIntoPackOutput(
  packOutput: PackOutput,
  db: CircuitJsonUtilObjects,
): void {
  const courtyardPills = db.pcb_courtyard_pill.list()
  if (courtyardPills.length === 0) return

  for (const packedComponent of packOutput.components) {
    if (!packedComponent.center) continue
    const componentPills = courtyardPills.filter(
      (pill) => pill.pcb_component_id === packedComponent.componentId,
    )
    if (componentPills.length === 0) continue

    let minX = Infinity
    let minY = Infinity
    let maxX = -Infinity
    let maxY = -Infinity

    if (packedComponent.courtyard) {
      const cx =
        packedComponent.center.x + packedComponent.courtyard.offsetFromCenter.x
      const cy =
        packedComponent.center.y + packedComponent.courtyard.offsetFromCenter.y
      minX = cx - packedComponent.courtyard.width / 2
      maxX = cx + packedComponent.courtyard.width / 2
      minY = cy - packedComponent.courtyard.height / 2
      maxY = cy + packedComponent.courtyard.height / 2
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
 * Excludes `pcb_courtyard_pill` from `repositionPcbComponentTo` and translates
 * owned pills deterministically by the component's board-world mm delta.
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

  const previousX = pcbComponent.center.x
  const previousY = pcbComponent.center.y
  repositionPcbComponentTo(
    circuitJson.filter((element) => element.type !== "pcb_courtyard_pill"),
    pcbComponentId,
    newCenter,
  )

  const deltaX = pcbComponent.center.x - previousX
  const deltaY = pcbComponent.center.y - previousY
  if (deltaX === 0 && deltaY === 0) return

  for (const element of circuitJson) {
    if (
      element.type === "pcb_courtyard_pill" &&
      element.pcb_component_id === pcbComponentId
    ) {
      element.center = {
        x: element.center.x + deltaX,
        y: element.center.y + deltaY,
      }
    }
  }
}

/**
 * Excludes `pcb_courtyard_pill` from `repositionPcbGroupTo` and translates
 * descendant pills deterministically by the group subtree's board-world mm delta.
 */
export function repositionPcbGroupWithCourtyardPills(
  circuitJson: AnyCircuitElement[],
  sourceGroupId: SourceGroup["source_group_id"],
  newCenter: Point,
): void {
  const sourceGroupIds = [sourceGroupId]
  for (let index = 0; index < sourceGroupIds.length; index++) {
    const parentId = sourceGroupIds[index]!
    for (const element of circuitJson) {
      if (
        element.type === "source_group" &&
        element.parent_source_group_id === parentId &&
        !sourceGroupIds.includes(element.source_group_id)
      ) {
        sourceGroupIds.push(element.source_group_id)
      }
    }
  }

  const subtreeElements = Array.from(
    new Set(
      sourceGroupIds.flatMap((groupId) =>
        buildSubtree(circuitJson, { source_group_id: groupId }),
      ),
    ),
  )
  const circuitJsonWithoutPills = circuitJson.filter(
    (element) => element.type !== "pcb_courtyard_pill",
  )

  // Pick a descendant pcb_component first: repositionPcbGroupTo mutates
  // pcb_component.center via transformPCBElements, whereas pcb_group.center is untouched.
  const anchorComponent = subtreeElements.find(
    (element): element is PcbComponent => element.type === "pcb_component",
  )
  if (anchorComponent) {
    const previousX = anchorComponent.center.x
    const previousY = anchorComponent.center.y
    repositionPcbGroupTo(circuitJsonWithoutPills, sourceGroupId, newCenter)
    const deltaX = anchorComponent.center.x - previousX
    const deltaY = anchorComponent.center.y - previousY
    if (deltaX === 0 && deltaY === 0) return

    for (const element of subtreeElements) {
      if (element.type === "pcb_courtyard_pill") {
        element.center = {
          x: element.center.x + deltaX,
          y: element.center.y + deltaY,
        }
      }
    }
    return
  }

  const nonPillPcbElements = subtreeElements.filter(
    (element) =>
      element.type.startsWith("pcb_") && element.type !== "pcb_courtyard_pill",
  )
  if (nonPillPcbElements.length === 0) return
  const { center: currentCenter } = findBoundsAndCenter(nonPillPcbElements)
  const deltaX = newCenter.x - currentCenter.x
  const deltaY = newCenter.y - currentCenter.y
  repositionPcbGroupTo(circuitJsonWithoutPills, sourceGroupId, newCenter)
  if (deltaX === 0 && deltaY === 0) return

  for (const element of subtreeElements) {
    if (element.type === "pcb_courtyard_pill") {
      element.center = {
        x: element.center.x + deltaX,
        y: element.center.y + deltaY,
      }
    }
  }
}
