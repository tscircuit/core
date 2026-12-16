import type { PrimitiveComponent } from "lib/components/base-components/PrimitiveComponent"

/**
 * Resolves `routingDisabled` on ancestors strictly below the routing scope.
 * The scope itself is excluded so callers can still build routing plans for a
 * board or subcircuit that disables routing as a whole.
 */
export function isWithinRoutingDisabledComponent(
  component: PrimitiveComponent,
  scope: PrimitiveComponent,
): boolean {
  let ancestor: PrimitiveComponent | null = component
  while (ancestor && ancestor !== scope) {
    if (
      ancestor._parsedProps &&
      "routingDisabled" in ancestor._parsedProps
    ) {
      return Boolean(ancestor._parsedProps.routingDisabled)
    }
    // Non-subcircuit groups do not declare `routingDisabled` in their parsed
    // schema, but the raw prop is still present on the component instance.
    if (ancestor.props && "routingDisabled" in ancestor.props) {
      return Boolean(ancestor.props.routingDisabled)
    }
    ancestor = ancestor.parent
  }
  return false
}
