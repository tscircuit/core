import {
  type CircuitJsonUtilObjects,
  findBoundsAndCenter,
  transformPCBElements,
} from "@tscircuit/circuit-json-util"
import { normalizeDegrees } from "@tscircuit/math-utils"
import type { PackOutput } from "calculate-packing"
import { applyToPoint, compose, rotate, translate } from "transformation-matrix"
import type { Keepout } from "../../Keepout"
import type { Group } from "../Group"
import type { ClusterInfo } from "./applyComponentConstraintClusters"

const updateCadRotation = ({
  db,
  pcbComponentId,
  rotationDegrees,
  layer,
}: {
  db: CircuitJsonUtilObjects
  pcbComponentId: string
  rotationDegrees: number
  layer?: string
}) => {
  if (rotationDegrees == null) return
  if (!db?.cad_component?.list) return

  const cadComponent = db.cad_component.getWhere({
    pcb_component_id: pcbComponentId,
  })
  if (!cadComponent) return

  const delta =
    layer?.toLowerCase?.() === "bottom" ? -rotationDegrees : rotationDegrees

  const currentRotationZ = cadComponent.rotation?.z ?? 0
  const nextRotation = {
    ...(cadComponent.rotation ?? { x: 0, y: 0, z: 0 }),
    z: normalizeDegrees(currentRotationZ + delta),
  }

  db.cad_component.update(cadComponent.cad_component_id, {
    rotation: nextRotation,
  })
  cadComponent.rotation = nextRotation
}

const isDescendantGroup = (
  db: any,
  groupId: string,
  ancestorId: string,
): boolean => {
  if (groupId === ancestorId) return true
  const group = db.source_group.get(groupId)
  if (!group || !group.parent_source_group_id) return false
  return isDescendantGroup(db, group.parent_source_group_id, ancestorId)
}

const collectKeepoutsById = (
  root: any,
  map = new Map<string, Keepout>(),
): Map<string, Keepout> => {
  if (root?.pcb_keepout_id) {
    map.set(root.pcb_keepout_id, root)
  }
  if (root?.children) {
    for (const child of root.children) {
      collectKeepoutsById(child, map)
    }
  }
  return map
}

const transformedRectKeepoutCorners = new WeakMap<
  object,
  Array<{ x: number; y: number }>
>()

const transformPackedElements = (
  elements: any[],
  transformMatrix: ReturnType<typeof compose>,
  keepoutsById: Map<string, Keepout>,
) => {
  // Compute the transformed AABB for rectangular keepouts before
  // transformPCBElements mutates elm.center. Track the exact 4 transformed
  // corners in a WeakMap across nested packing passes so multi-pass packing
  // composes transforms cleanly without losing prior rotations or polluting
  // Circuit JSON.
  const rectKeepoutSizes = new Map<any, { width: number; height: number }>()
  for (const elm of elements) {
    if (elm.type === "pcb_keepout" && elm.shape === "rect") {
      const existingCorners = transformedRectKeepoutCorners.get(elm)
      let corners: Array<{ x: number; y: number }>
      if (existingCorners) {
        corners = existingCorners.map((pt) => applyToPoint(transformMatrix, pt))
      } else {
        const keepoutComp = keepoutsById.get(elm.pcb_keepout_id)
        const parsedProps = keepoutComp?._parsedProps
        if (keepoutComp && parsedProps?.shape === "rect") {
          const hw = parsedProps.width / 2
          const hh = parsedProps.height / 2
          const totalTransform = compose(
            transformMatrix,
            keepoutComp._computePcbGlobalTransformBeforeLayout(),
          )
          corners = [
            applyToPoint(totalTransform, { x: -hw, y: -hh }),
            applyToPoint(totalTransform, { x: hw, y: -hh }),
            applyToPoint(totalTransform, { x: hw, y: hh }),
            applyToPoint(totalTransform, { x: -hw, y: hh }),
          ]
        } else {
          const hw = elm.width / 2
          const hh = elm.height / 2
          corners = [
            applyToPoint(transformMatrix, {
              x: elm.center.x - hw,
              y: elm.center.y - hh,
            }),
            applyToPoint(transformMatrix, {
              x: elm.center.x + hw,
              y: elm.center.y - hh,
            }),
            applyToPoint(transformMatrix, {
              x: elm.center.x + hw,
              y: elm.center.y + hh,
            }),
            applyToPoint(transformMatrix, {
              x: elm.center.x - hw,
              y: elm.center.y + hh,
            }),
          ]
        }
      }
      transformedRectKeepoutCorners.set(elm, corners)
      const xs = corners.map((c) => c.x)
      const ys = corners.map((c) => c.y)
      rectKeepoutSizes.set(elm, {
        width: Math.max(...xs) - Math.min(...xs),
        height: Math.max(...ys) - Math.min(...ys),
      })
    }
  }

  transformPCBElements(elements, transformMatrix)

  for (const [elm, size] of rectKeepoutSizes) {
    elm.width = size.width
    elm.height = size.height
  }
}

export const applyPackOutput = (
  group: Group,
  packOutput: PackOutput,
  clusterMap: Record<string, ClusterInfo>,
  initialPackOutput: PackOutput,
) => {
  const { db } = group.root!
  const keepoutsById = collectKeepoutsById(group)

  for (const packedComponent of packOutput.components) {
    // Static components participate in collision and network scoring, but their
    // authored position must remain untouched by the packing output.
    if (packedComponent.isStatic) continue

    const { center, componentId, ccwRotationOffset, ccwRotationDegrees } =
      packedComponent

    const cluster = clusterMap[componentId]
    if (cluster) {
      const rotationDegrees = ccwRotationDegrees ?? ccwRotationOffset ?? 0
      const angleRad = (rotationDegrees * Math.PI) / 180
      for (const memberId of cluster.componentIds) {
        const rel = cluster.relativeCenters![memberId]
        if (!rel) continue
        db.pcb_component.update(memberId, {
          position_mode: "packed",
        })
        const rotatedRel = {
          x: rel.x * Math.cos(angleRad) - rel.y * Math.sin(angleRad),
          y: rel.x * Math.sin(angleRad) + rel.y * Math.cos(angleRad),
        }
        const member = db.pcb_component.get(memberId)
        if (!member) continue
        const originalCenter = member.center
        const transformMatrix = compose(
          group._computePcbGlobalTransformBeforeLayout(),
          translate(center.x + rotatedRel.x, center.y + rotatedRel.y),
          rotate(angleRad),
          translate(-originalCenter.x, -originalCenter.y),
        )
        const related = db
          .toArray()
          .filter(
            (elm) =>
              "pcb_component_id" in elm && elm.pcb_component_id === memberId,
          )
        transformPackedElements(related as any, transformMatrix, keepoutsById)
        updateCadRotation({
          db,
          pcbComponentId: memberId,
          rotationDegrees,
          layer: member.layer,
        })
      }
      continue
    }

    const pcbComponent = db.pcb_component.get(componentId)
    if (pcbComponent) {
      db.pcb_component.update(componentId, {
        position_mode: "packed",
      })
      const currentGroupId = group.source_group_id
      const sourceComponent = db.source_component.get(
        pcbComponent.source_component_id,
      )
      const componentGroupId = sourceComponent?.source_group_id
      if (
        componentGroupId !== undefined &&
        !isDescendantGroup(db, componentGroupId, currentGroupId!)
      ) {
        continue
      }

      const originalCenter = pcbComponent.center
      const rotationDegrees = ccwRotationDegrees ?? ccwRotationOffset ?? 0
      const transformMatrix = compose(
        group._computePcbGlobalTransformBeforeLayout(),
        translate(center.x, center.y),
        rotate((rotationDegrees * Math.PI) / 180),
        translate(-originalCenter.x, -originalCenter.y),
      )

      const related = db
        .toArray()
        .filter(
          (elm) =>
            "pcb_component_id" in elm && elm.pcb_component_id === componentId,
        )
      transformPackedElements(related as any, transformMatrix, keepoutsById)
      updateCadRotation({
        db,
        pcbComponentId: componentId,
        rotationDegrees,
        layer: pcbComponent.layer,
      })
      continue
    }

    const pcbGroup = db.pcb_group
      .list()
      .find((g) => g.source_group_id === componentId)
    if (!pcbGroup) continue

    const initialPackedComponent = initialPackOutput.components.find(
      (component) => component.componentId === componentId,
    )
    // The converter's aggregate center is the origin used for descendant
    // offsets. pcb_group.center can still contain its pre-layout default.
    const originalCenter = initialPackedComponent?.center ?? pcbGroup.center
    const rotationDegrees = ccwRotationDegrees ?? ccwRotationOffset ?? 0
    const transformMatrix = compose(
      group._computePcbGlobalTransformBeforeLayout(),
      translate(center.x, center.y),
      rotate((rotationDegrees * Math.PI) / 180),
      translate(-originalCenter.x, -originalCenter.y),
    )

    const relatedElements = db.toArray().filter((elm) => {
      if ("source_group_id" in elm && elm.source_group_id) {
        if (elm.source_group_id === componentId) {
          return true
        }
        if (isDescendantGroup(db, elm.source_group_id, componentId)) {
          return true
        }
      }
      if (
        elm.type === "pcb_keepout" &&
        "pcb_group_id" in elm &&
        elm.pcb_group_id
      ) {
        const elmPcbGroup = db.pcb_group.get(elm.pcb_group_id)
        if (elmPcbGroup?.source_group_id) {
          if (elmPcbGroup.source_group_id === componentId) {
            return true
          }
          if (isDescendantGroup(db, elmPcbGroup.source_group_id, componentId)) {
            return true
          }
        }
      }
      if ("source_component_id" in elm && elm.source_component_id) {
        const sourceComponent = db.source_component.get(elm.source_component_id)
        if (sourceComponent?.source_group_id) {
          if (sourceComponent.source_group_id === componentId) {
            return true
          }
          if (
            isDescendantGroup(db, sourceComponent.source_group_id, componentId)
          ) {
            return true
          }
        }
      }
      if ("pcb_component_id" in elm && elm.pcb_component_id) {
        const pcbComp = db.pcb_component.get(elm.pcb_component_id)
        if (pcbComp?.source_component_id) {
          const sourceComp = db.source_component.get(
            pcbComp.source_component_id,
          )
          if (sourceComp?.source_group_id) {
            if (sourceComp.source_group_id === componentId) {
              return true
            }
            if (
              isDescendantGroup(db, sourceComp.source_group_id, componentId)
            ) {
              return true
            }
          }
        }
      }
      return false
    })

    for (const elm of relatedElements) {
      if (elm.type === "pcb_component") {
        db.pcb_component.update(elm.pcb_component_id, {
          position_mode: "packed",
        })
      }
    }

    transformPackedElements(
      relatedElements as any,
      transformMatrix,
      keepoutsById,
    )
    db.pcb_group.update(pcbGroup.pcb_group_id, { center })
  }

  // Packing transforms Circuit JSON, so derive the group bounds from the
  // transformed PCB components instead of their authored positions.
  if (group.pcb_group_id) {
    const groupPcbComponents = db.pcb_component.list({
      pcb_group_id: group.pcb_group_id,
    })
    group.calculatePcbGroupBounds(findBoundsAndCenter(groupPcbComponents))
  }
}
