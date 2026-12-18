import { getElementId } from "@tscircuit/circuit-json-util"
import { orderedRenderPhases } from "lib/components/base-components/Renderable"
import type { PrimitiveComponent } from "./PrimitiveComponent"

const recordPhases = orderedRenderPhases.slice(
  orderedRenderPhases.indexOf("SourceRender"),
)

export function removeDetachedComponentRecords(
  component: PrimitiveComponent,
  insideRemovedComponent = false,
) {
  const root = component.root
  if (!root) return

  // Ports and pads also carry their owner's IDs. Only a normal component
  // owns the full set of source, schematic and footprint records.
  const ownsRecords =
    "_isNormalComponent" in component && component._isNormalComponent === true
  if (ownsRecords) {
    const { source_component_id, pcb_component_id, schematic_component_id } =
      component
    if (source_component_id || pcb_component_id || schematic_component_id) {
      const owned = root.db
        .toArray()
        .filter(
          (element) =>
            (source_component_id &&
              "source_component_id" in element &&
              element.source_component_id === source_component_id) ||
            (pcb_component_id &&
              "pcb_component_id" in element &&
              element.pcb_component_id === pcb_component_id) ||
            (schematic_component_id &&
              "schematic_component_id" in element &&
              element.schematic_component_id === schematic_component_id),
        )
      for (const element of owned) {
        root.db[element.type].delete(getElementId(element))
      }
      component.getSubcircuit()._normalComponentNameMap = null
    }
  }

  for (const child of component.children) {
    removeDetachedComponentRecords(child, ownsRecords || insideRemovedComponent)
  }

  if (!ownsRecords && !insideRemovedComponent) return

  // Keep the constructed subtree, but let it emit fresh records if reattached.
  component.source_component_id = null
  component.pcb_component_id = null
  component.schematic_component_id = null
  component.cad_component_id = null
  for (const phase of recordPhases) {
    component.renderPhaseStates[phase].initialized = false
  }
}
