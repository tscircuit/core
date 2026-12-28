import type { CircuitJsonUtilObjects } from "@tscircuit/circuit-json-util"
import type { AnyCircuitElement } from "circuit-json"
import type { PrimitiveComponent } from "lib/components/base-components/PrimitiveComponent"
import type { Via } from "lib/components/primitive-components/Via"

/**
 * Vias emit their own pcb_component, so the elements of a via inside a
 * footprint aren't found by the pcb_component_id of the component that owns the
 * footprint. Layouts that move the owner need to move these elements too.
 */
export const getFootprintViaElements = (
  component: PrimitiveComponent,
  db: CircuitJsonUtilObjects,
): AnyCircuitElement[] => {
  const vias = component.children
    .filter((child) => child.componentName === "Footprint")
    .flatMap((footprint) => footprint.getDescendants())
    .filter((child): child is Via => child.componentName === "Via")

  return vias.flatMap((via) => {
    if (!via.pcb_component_id || !via.pcb_via_id) return []
    const pcbComponent = db.pcb_component.get(via.pcb_component_id)
    const pcbVia = db.pcb_via.get(via.pcb_via_id)
    return [
      ...(pcbComponent ? [pcbComponent] : []),
      ...(pcbVia ? [pcbVia] : []),
      ...db.pcb_port.list({ pcb_component_id: via.pcb_component_id }),
    ]
  })
}
