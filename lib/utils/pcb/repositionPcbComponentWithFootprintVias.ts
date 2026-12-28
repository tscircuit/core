import {
  repositionPcbComponentTo,
  transformPCBElements,
} from "@tscircuit/circuit-json-util"
import type { PrimitiveComponent } from "lib/components/base-components/PrimitiveComponent"
import { translate } from "transformation-matrix"
import { getFootprintViaElements } from "./getFootprintViaElements"

/** Move a component's PCB elements, including the vias in its footprint. */
export const repositionPcbComponentWithFootprintVias = (
  component: PrimitiveComponent,
  position: { x: number; y: number },
): void => {
  const { db } = component.root!
  const pcbComponent = db.pcb_component.get(component.pcb_component_id!)
  if (!pcbComponent) return

  const deltaX = position.x - pcbComponent.center.x
  const deltaY = position.y - pcbComponent.center.y

  repositionPcbComponentTo(
    db.toArray(),
    pcbComponent.pcb_component_id,
    position,
  )
  transformPCBElements(
    getFootprintViaElements(component, db),
    translate(deltaX, deltaY),
  )
}
