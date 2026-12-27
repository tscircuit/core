import type { IsolatedCircuit } from "lib/IsolatedCircuit"
import type { PrimitiveComponent } from "lib/components/base-components/PrimitiveComponent"
import type { PcbStackupId } from "lib/components/normal-components/Board/BoardI"

function boardOwnsImplicitPcbStackup(
  component: PrimitiveComponent,
  pcb_stackup_id: PcbStackupId,
): boolean {
  if (component.lowercaseComponentName === "board") {
    return component._getBoard()?._implicitPcbStackupId === pcb_stackup_id
  }
  return component.children.some((child) =>
    boardOwnsImplicitPcbStackup(child, pcb_stackup_id),
  )
}

export function isImplicitPcbStackup(
  pcb_stackup_id: PcbStackupId,
  root: IsolatedCircuit | null | undefined,
): boolean {
  return (
    root?.children.some((child) =>
      boardOwnsImplicitPcbStackup(child, pcb_stackup_id),
    ) ?? false
  )
}
