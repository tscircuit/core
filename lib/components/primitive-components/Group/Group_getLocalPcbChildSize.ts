import type { PrimitiveComponent } from "lib/components/base-components/PrimitiveComponent"
import {
  applyToPoint,
  compose,
  inverse,
  type Matrix,
} from "transformation-matrix"
import type { Group } from "./Group"
import type { IGroup } from "./IGroup"
import type { NormalComponent } from "lib/components/base-components/NormalComponent"

type PcbLayoutChild = NormalComponent | IGroup

const NON_PHYSICAL_PCB_PRIMITIVE_PREFIXES = [
  "Silkscreen",
  "PcbNote",
  "Courtyard",
  "FabricationNote",
]

const isPhysicalPcbPrimitive = (component: PrimitiveComponent) =>
  component.isPcbPrimitive &&
  !NON_PHYSICAL_PCB_PRIMITIVE_PREFIXES.some((prefix) =>
    component.componentName.startsWith(prefix),
  )

const getLocalPcbPrimitiveBounds = (
  component: PrimitiveComponent,
  groupToLocalTransform: Matrix,
) => {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  let hasBounds = false

  const visit = (child: PrimitiveComponent) => {
    if (isPhysicalPcbPrimitive(child)) {
      const relativeTransform = compose(
        groupToLocalTransform,
        child._computePcbGlobalTransformBeforeLayout(),
      )
      const props = child._parsedProps as {
        shape?: string
        points?: { x: number; y: number }[]
      }
      const localPoints =
        child.componentName === "SmtPad" && props.shape === "polygon"
          ? (props.points ?? [])
          : (() => {
              const { left, right, top, bottom } =
                child._getPcbLocalBoundsBeforeLayout()
              return [
                { x: left, y: bottom },
                { x: right, y: bottom },
                { x: right, y: top },
                { x: left, y: top },
              ]
            })()
      const corners = localPoints.map((point) =>
        applyToPoint(relativeTransform, point),
      )

      for (const corner of corners) {
        minX = Math.min(minX, corner.x)
        minY = Math.min(minY, corner.y)
        maxX = Math.max(maxX, corner.x)
        maxY = Math.max(maxY, corner.y)
      }
      hasBounds = true
    } else if (child.children.length > 0) {
      for (const nestedChild of child.children) visit(nestedChild)
    }
  }

  visit(component)

  if (!hasBounds) return null

  return {
    width: maxX - minX,
    height: maxY - minY,
  }
}

/**
 * Returns a component's PCB layout size in its parent group's local PCB frame
 * (mm, +X right, +Y top, +Z above). Stored pcb_component bounds are
 * axis-aligned in board-world coordinates, so a rotated parent group would
 * otherwise swap or skew child dimensions during layout.
 */
export const getGroupLocalPcbChildSize = (
  group: Group,
  child: PcbLayoutChild,
): { width: number; height: number } | null => {
  const inverseGroupTransform = inverse(
    group._computePcbGlobalTransformBeforeLayout(),
  )
  const primitiveBounds = getLocalPcbPrimitiveBounds(
    child as unknown as PrimitiveComponent,
    inverseGroupTransform,
  )
  if (primitiveBounds) return primitiveBounds

  return child._getMinimumFlexContainerSize()
}
