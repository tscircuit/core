import type {
  InputComponent,
  InputObstacle,
  PackedComponent,
} from "calculate-packing"
import { applyToPoint, compose, rotate, translate } from "transformation-matrix"

interface AxisAlignedBox {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

export interface BoundedPackRetryResult {
  components: PackedComponent[] | null
  timedOut: boolean
}

const EPSILON = 1e-6

const normalizeRotation = (degrees: number): number =>
  ((degrees % 360) + 360) % 360

/**
 * Computes the axis-aligned footprint box around `(0, 0)` in group-local
 * packing space (mm, +X right, +Y up) after rotating `component` CCW by
 * `rotationDegrees`.
 */
const getRotatedComponentLocalBox = (
  component: InputComponent,
  rotationDegrees: number,
): AxisAlignedBox => {
  const rotationMatrix = rotate((rotationDegrees * Math.PI) / 180)
  const rawRects = component.courtyard
    ? [
        {
          cx: component.courtyard.offsetFromCenter.x,
          cy: component.courtyard.offsetFromCenter.y,
          w: component.courtyard.width,
          h: component.courtyard.height,
        },
      ]
    : component.pads.map((pad) => ({
        cx: pad.offset.x,
        cy: pad.offset.y,
        w: pad.size.x,
        h: pad.size.y,
      }))

  if (rawRects.length === 0) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0 }
  }

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  for (const rect of rawRects) {
    const corners = [
      { x: rect.cx - rect.w / 2, y: rect.cy - rect.h / 2 },
      { x: rect.cx + rect.w / 2, y: rect.cy - rect.h / 2 },
      { x: rect.cx + rect.w / 2, y: rect.cy + rect.h / 2 },
      { x: rect.cx - rect.w / 2, y: rect.cy + rect.h / 2 },
    ]
    for (const corner of corners) {
      const rotated = applyToPoint(rotationMatrix, corner)
      minX = Math.min(minX, rotated.x)
      minY = Math.min(minY, rotated.y)
      maxX = Math.max(maxX, rotated.x)
      maxY = Math.max(maxY, rotated.y)
    }
  }

  return { minX, minY, maxX, maxY }
}

const isWithinBounds = (box: AxisAlignedBox, bounds: AxisAlignedBox): boolean =>
  box.minX >= bounds.minX - EPSILON &&
  box.maxX <= bounds.maxX + EPSILON &&
  box.minY >= bounds.minY - EPSILON &&
  box.maxY <= bounds.maxY + EPSILON

const boxesViolateGap = (
  boxA: AxisAlignedBox,
  boxB: AxisAlignedBox,
  minGap: number,
): boolean =>
  boxA.minX < boxB.maxX + minGap - EPSILON &&
  boxA.maxX > boxB.minX - minGap + EPSILON &&
  boxA.minY < boxB.maxY + minGap - EPSILON &&
  boxA.maxY > boxB.minY - minGap + EPSILON

const uniqueSortedNumbers = (values: number[]): number[] => {
  const sorted = [...values].sort((a, b) => a - b)
  const unique: number[] = []
  for (const value of sorted) {
    const prev = unique[unique.length - 1]
    if (prev === undefined || Math.abs(value - prev) > EPSILON) {
      unique.push(value)
    }
  }
  return unique
}

const buildPackedComponent = (
  component: InputComponent,
  center: { x: number; y: number },
  rotationDegrees: number,
): PackedComponent => {
  const placementTransform = compose(
    translate(center.x, center.y),
    rotate((rotationDegrees * Math.PI) / 180),
  )
  const isQuarterTurn =
    normalizeRotation(rotationDegrees) === 90 ||
    normalizeRotation(rotationDegrees) === 270

  return {
    ...component,
    center,
    ccwRotationOffset: rotationDegrees,
    ccwRotationDegrees: rotationDegrees,
    pads: component.pads.map((pad) => ({
      ...pad,
      absoluteCenter: applyToPoint(placementTransform, pad.offset),
      size: isQuarterTurn ? { x: pad.size.y, y: pad.size.x } : pad.size,
    })),
  }
}

const attemptBottomLeftBoundedPack = ({
  components,
  obstacleBoxes,
  bounds,
  minGap,
  preferredRotations,
  isTimedOut,
}: {
  components: InputComponent[]
  obstacleBoxes: AxisAlignedBox[]
  bounds: AxisAlignedBox
  minGap: number
  preferredRotations: number[]
  isTimedOut: () => boolean
}): BoundedPackRetryResult => {
  const placedBoxes: AxisAlignedBox[] = [...obstacleBoxes]
  const packedComponents: PackedComponent[] = []

  for (const component of components) {
    if (isTimedOut()) {
      return { components: null, timedOut: true }
    }

    const allowedSet = new Set(
      (component.availableRotationDegrees ?? [0, 90, 180, 270]).map(
        normalizeRotation,
      ),
    )
    const candidateRotations = preferredRotations.filter((rot) =>
      allowedSet.has(normalizeRotation(rot)),
    )
    const rotationsToTry =
      candidateRotations.length > 0
        ? candidateRotations
        : Array.from(allowedSet)

    const candidateYs = uniqueSortedNumbers([
      bounds.minY,
      ...placedBoxes
        .map((box) => box.maxY + minGap)
        .filter((y) => y >= bounds.minY - EPSILON && y <= bounds.maxY),
    ])
    const candidateXs = uniqueSortedNumbers([
      bounds.minX,
      ...placedBoxes
        .map((box) => box.maxX + minGap)
        .filter((x) => x >= bounds.minX - EPSILON && x <= bounds.maxX),
    ])

    let bestPlacement:
      | {
          center: { x: number; y: number }
          rotationDegrees: number
          placedBox: AxisAlignedBox
          yMin: number
          xMin: number
        }
      | undefined

    for (const rotationDegrees of rotationsToTry) {
      if (isTimedOut()) {
        return { components: null, timedOut: true }
      }

      const localBox = getRotatedComponentLocalBox(component, rotationDegrees)
      const width = localBox.maxX - localBox.minX
      const height = localBox.maxY - localBox.minY

      for (const yMin of candidateYs) {
        if (isTimedOut()) {
          return { components: null, timedOut: true }
        }
        if (bestPlacement && yMin > bestPlacement.yMin + EPSILON) break
        if (yMin + height > bounds.maxY + EPSILON) continue

        for (const xMin of candidateXs) {
          if (isTimedOut()) {
            return { components: null, timedOut: true }
          }
          if (
            bestPlacement &&
            Math.abs(yMin - bestPlacement.yMin) <= EPSILON &&
            xMin >= bestPlacement.xMin - EPSILON
          ) {
            break
          }
          if (xMin + width > bounds.maxX + EPSILON) continue

          const placedBox: AxisAlignedBox = {
            minX: xMin,
            maxX: xMin + width,
            minY: yMin,
            maxY: yMin + height,
          }
          if (!isWithinBounds(placedBox, bounds)) continue

          const hasCollision = placedBoxes.some((existingBox) =>
            boxesViolateGap(placedBox, existingBox, minGap),
          )
          if (hasCollision) continue

          bestPlacement = {
            center: {
              x: xMin - localBox.minX,
              y: yMin - localBox.minY,
            },
            rotationDegrees,
            placedBox,
            yMin,
            xMin,
          }
          break
        }
      }
    }

    if (!bestPlacement) {
      return { components: null, timedOut: false }
    }

    placedBoxes.push(bestPlacement.placedBox)
    packedComponents.push(
      buildPackedComponent(
        component,
        bestPlacement.center,
        bestPlacement.rotationDegrees,
      ),
    )
  }

  return { components: packedComponents, timedOut: false }
}

/**
 * Deterministic bounded bottom-left packing retry in group-local packing space
 * (mm, +X right, +Y up). Preserves `minGap`, `bounds`, and all `obstacles`
 * without reducing clearance when PackSolver2's center-outward pass fails to
 * pack all components inside a bounded `pcbPack` group.
 */
export const tryPackLayerComponentsInBounds = ({
  components,
  obstacles,
  bounds,
  minGap,
  deadlineMs,
  getCurrentTime = () => performance.now(),
}: {
  components: InputComponent[]
  obstacles: InputObstacle[]
  bounds: AxisAlignedBox
  minGap: number
  deadlineMs?: number
  getCurrentTime?: () => number
}): BoundedPackRetryResult => {
  const isTimedOut = (): boolean =>
    deadlineMs !== undefined && getCurrentTime() >= deadlineMs

  if (isTimedOut()) {
    return { components: null, timedOut: true }
  }

  const nonStaticComponents = components.filter(
    (component) => !component.isStatic,
  )
  if (nonStaticComponents.length === 0) {
    return { components: [], timedOut: false }
  }

  const obstacleBoxes: AxisAlignedBox[] = obstacles.map((obstacle) => ({
    minX: obstacle.absoluteCenter.x - obstacle.width / 2,
    maxX: obstacle.absoluteCenter.x + obstacle.width / 2,
    minY: obstacle.absoluteCenter.y - obstacle.height / 2,
    maxY: obstacle.absoluteCenter.y + obstacle.height / 2,
  }))

  const sortedComponents = [...nonStaticComponents].sort((a, b) => {
    const boxA = getRotatedComponentLocalBox(a, 0)
    const boxB = getRotatedComponentLocalBox(b, 0)
    const areaA = (boxA.maxX - boxA.minX) * (boxA.maxY - boxA.minY)
    const areaB = (boxB.maxX - boxB.minX) * (boxB.maxY - boxB.minY)
    return areaB - areaA
  })

  for (const preferredRotations of [
    [0, 180, 90, 270],
    [90, 270, 0, 180],
  ]) {
    if (isTimedOut()) {
      return { components: null, timedOut: true }
    }
    const attempt = attemptBottomLeftBoundedPack({
      components: sortedComponents,
      obstacleBoxes,
      bounds,
      minGap,
      preferredRotations,
      isTimedOut,
    })
    if (attempt.timedOut || attempt.components) {
      return attempt
    }
  }

  return { components: null, timedOut: false }
}
