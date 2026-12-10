import type { CircuitJsonUtilObjects } from "@tscircuit/circuit-json-util"

export interface PcbComponentTransform {
  center: { x: number; y: number }
  rotation: number
}

export const getPcbComponentTransformsById = (
  db: CircuitJsonUtilObjects,
): ReadonlyMap<string, PcbComponentTransform> => {
  const transformsById = new Map<string, PcbComponentTransform>()
  for (const pcbComponent of db.pcb_component.list()) {
    transformsById.set(pcbComponent.pcb_component_id, {
      center: { x: pcbComponent.center.x, y: pcbComponent.center.y },
      rotation: pcbComponent.rotation ?? 0,
    })
  }
  return transformsById
}
