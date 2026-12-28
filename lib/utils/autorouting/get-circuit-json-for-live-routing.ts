import type { IsolatedCircuit } from "lib/IsolatedCircuit"
import { isInferredPcbStackup } from "./is-inferred-pcb-stackup"

export function getCircuitJsonForLiveRouting(
  root: Pick<IsolatedCircuit, "db" | "children">,
) {
  // Inferred constructions are available to simulation and export. Live
  // routing uses its existing via-length estimates for these boards.
  return root.db
    .toArray()
    .filter(
      (element) =>
        element.type !== "pcb_stackup" || !isInferredPcbStackup(element, root),
    )
}
