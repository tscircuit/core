import type { CircuitJsonUtilObjects } from "@tscircuit/circuit-json-util"
import type { Point } from "circuit-json"
import type { PrimitiveComponent } from "lib/components/base-components/PrimitiveComponent"

export function resolvePcbDimensionSelectorTarget(
  subcircuit: { selectOne: (selector: string) => PrimitiveComponent | null },
  selector: string,
): PrimitiveComponent | null {
  const trimmed = selector.trim()
  if (!trimmed) return null

  if (trimmed.startsWith(".")) {
    return subcircuit.selectOne(trimmed)
  }

  // Bare component names such as "R1" historically resolved via `.${name}`.
  if (/^[A-Za-z0-9_-]+$/.test(trimmed)) {
    return subcircuit.selectOne(`.${trimmed}`) ?? subcircuit.selectOne(trimmed)
  }

  return subcircuit.selectOne(trimmed) ?? subcircuit.selectOne(`.${trimmed}`)
}

export function getPcbDimensionTargetPosition(
  target: PrimitiveComponent,
  db?: CircuitJsonUtilObjects,
): Point {
  if (db) {
    const targetWithIds = target as PrimitiveComponent & {
      pcb_port_id?: string | null
      pcb_group_id?: string | null
      pcb_via_id?: string | null
      pcb_hole_id?: string | null
      pcb_plated_hole_id?: string | null
      pcb_smtpad_id?: string | null
    }

    if (targetWithIds.pcb_port_id) {
      const pcbPort = db.pcb_port.get(targetWithIds.pcb_port_id)
      if (pcbPort) {
        return { x: pcbPort.x, y: pcbPort.y }
      }
    }

    if (target.pcb_component_id) {
      const pcbComponent = db.pcb_component.get(target.pcb_component_id)
      if (pcbComponent?.center) {
        return { x: pcbComponent.center.x, y: pcbComponent.center.y }
      }
    }

    if (targetWithIds.pcb_group_id) {
      const pcbGroup = db.pcb_group.get(targetWithIds.pcb_group_id)
      if (pcbGroup?.center) {
        return { x: pcbGroup.center.x, y: pcbGroup.center.y }
      }
    }

    if (targetWithIds.pcb_via_id) {
      const pcbVia = db.pcb_via.get(targetWithIds.pcb_via_id)
      if (pcbVia) {
        return { x: pcbVia.x, y: pcbVia.y }
      }
    }

    if (targetWithIds.pcb_hole_id) {
      const pcbHole = db.pcb_hole.get(targetWithIds.pcb_hole_id)
      if (pcbHole) {
        return { x: pcbHole.x, y: pcbHole.y }
      }
    }

    if (targetWithIds.pcb_plated_hole_id) {
      const pcbPlatedHole = db.pcb_plated_hole.get(
        targetWithIds.pcb_plated_hole_id,
      )
      if (pcbPlatedHole) {
        return { x: pcbPlatedHole.x, y: pcbPlatedHole.y }
      }
    }

    if (targetWithIds.pcb_smtpad_id) {
      const pcbSmtPad = db.pcb_smtpad.get(targetWithIds.pcb_smtpad_id)
      if (pcbSmtPad) {
        if ("x" in pcbSmtPad && "y" in pcbSmtPad) {
          return { x: pcbSmtPad.x, y: pcbSmtPad.y }
        }
        if (pcbSmtPad.shape === "polygon" && pcbSmtPad.points.length > 0) {
          let minX = Infinity
          let maxX = -Infinity
          let minY = Infinity
          let maxY = -Infinity
          for (const pt of pcbSmtPad.points) {
            minX = Math.min(minX, pt.x)
            maxX = Math.max(maxX, pt.x)
            minY = Math.min(minY, pt.y)
            maxY = Math.max(maxY, pt.y)
          }
          return { x: (minX + maxX) / 2, y: (minY + maxY) / 2 }
        }
      }
    }
  }

  return target._getGlobalPcbPositionBeforeLayout()
}

export function formatPcbDimensionDistanceText({
  from,
  to,
  units,
}: {
  from: Point
  to: Point
  units: "mm" | "in"
}): string {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const distanceInMillimeters = Math.sqrt(dx * dx + dy * dy)

  const distanceInUnits =
    units === "in" ? distanceInMillimeters / 25.4 : distanceInMillimeters

  const roundedDistance = Math.round(distanceInUnits)
  const isWholeNumber = Math.abs(distanceInUnits - roundedDistance) < 1e-9

  if (isWholeNumber) {
    return `${roundedDistance}${units}`
  }

  const decimalPlaces = units === "in" ? 3 : 2
  const valueText =
    units === "in"
      ? Number(distanceInUnits.toFixed(decimalPlaces)).toString()
      : distanceInUnits.toFixed(decimalPlaces)

  return `${valueText}${units}`
}
