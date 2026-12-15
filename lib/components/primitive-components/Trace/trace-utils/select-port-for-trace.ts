import type { PrimitiveComponent } from "lib/components/base-components/PrimitiveComponent"
import type { Port } from "../../Port"

/**
 * Select the port that a trace endpoint refers to. The selector either names
 * the port ("U1.pin1") or a component that has only one port ("TP1").
 */
export const selectPortForTrace = (
  subcircuit: Pick<PrimitiveComponent, "selectOne">,
  selector: string,
): Port | null => {
  const port = subcircuit.selectOne<Port>(selector, { type: "port" })
  if (port) return port

  const hasExplicitPortToken =
    selector.lastIndexOf(".") > selector.lastIndexOf(" ")
  if (hasExplicitPortToken) return null

  let targetComponent = subcircuit.selectOne(selector)
  if (!targetComponent && !/[.#\[]/.test(selector)) {
    targetComponent = subcircuit.selectOne(`.${selector}`)
  }
  if (!targetComponent) return null

  const ports = targetComponent.children.filter(
    (c) => c.componentName === "Port",
  ) as Port[]

  return ports.length === 1 ? ports[0] : null
}
