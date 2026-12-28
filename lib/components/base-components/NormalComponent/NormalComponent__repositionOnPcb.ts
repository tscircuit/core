import type { NormalComponent } from "./NormalComponent"
import { repositionPcbGroupTo } from "@tscircuit/circuit-json-util"
import { repositionPcbComponentWithFootprintVias } from "lib/utils/pcb/repositionPcbComponentWithFootprintVias"

/**
 * Reposition this component on the PCB to the specified coordinates
 */
export const NormalComponent__repositionOnPcb = (
  component: NormalComponent,
  position: { x: number; y: number },
): void => {
  // For regular components, reposition PCB component
  if (component.pcb_component_id) {
    repositionPcbComponentWithFootprintVias(component, position)
    return
  }

  // For groups, reposition PCB group
  if ((component as any).source_group_id) {
    repositionPcbGroupTo(
      component.root!.db.toArray(),
      (component as any).source_group_id,
      position,
    )
    return
  }

  throw new Error(
    `Cannot reposition component ${component.getString()}: no pcb_component_id or source_group_id`,
  )
}
