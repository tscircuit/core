import type { PrimitiveComponent } from "lib/components/base-components/PrimitiveComponent"
import type { Port } from "lib/components/primitive-components/Port"
import type { Trace } from "lib/components/primitive-components/Trace/Trace"

function getExplicitRoutingDisabled(
  component: PrimitiveComponent,
): boolean | undefined {
  const parsedRoutingDisabled =
    component._parsedProps && "routingDisabled" in component._parsedProps
      ? component._parsedProps.routingDisabled
      : undefined
  const rawRoutingDisabled =
    component.props && "routingDisabled" in component.props
      ? component.props.routingDisabled
      : undefined
  const explicitRoutingDisabled = parsedRoutingDisabled ?? rawRoutingDisabled
  return explicitRoutingDisabled === undefined
    ? undefined
    : Boolean(explicitRoutingDisabled)
}

/**
 * Fast tree scan checking whether any descendant strictly inside
 * `subcircuitRoot` explicitly enables `routingDisabled`. Avoids selector queries
 * when no `routingDisabled` groups/components exist in the subcircuit.
 */
export function hasRoutingDisabledDescendant(
  subcircuitRoot:
    | (Pick<PrimitiveComponent, "selectAll"> &
        Partial<Pick<PrimitiveComponent, "children">>)
    | null
    | undefined,
): boolean {
  if (!subcircuitRoot) return false
  if (Array.isArray(subcircuitRoot.children)) {
    const stack: PrimitiveComponent[] = [...subcircuitRoot.children]
    while (stack.length > 0) {
      const current = stack.pop()!
      if (getExplicitRoutingDisabled(current) === true) {
        return true
      }
      if (current.children.length > 0) {
        stack.push(...current.children)
      }
    }
    return false
  }
  return (subcircuitRoot.selectAll?.("group") ?? []).some(
    (group) => getExplicitRoutingDisabled(group) === true,
  )
}

/**
 * Checks whether `component` inherits `routingDisabled` from itself or an
 * ancestor strictly inside `subcircuitRoot` (excluding `subcircuitRoot`).
 */
export function isRoutingDisabledWithinSubcircuit(
  component: PrimitiveComponent | null | undefined,
  subcircuitRoot: PrimitiveComponent | null | undefined,
): boolean {
  let current: PrimitiveComponent | null | undefined = component
  while (current && current !== subcircuitRoot) {
    const explicitRoutingDisabled = getExplicitRoutingDisabled(current)
    if (explicitRoutingDisabled !== undefined) {
      return explicitRoutingDisabled
    }
    current = current.parent
  }
  return false
}

/**
 * Determines whether a trace has no routable endpoints remaining once
 * `routingDisabled` groups/components within `subcircuitRoot` are excluded.
 */
export function isTraceExcludedByRoutingDisabled(
  trace: Trace,
  subcircuitRoot: PrimitiveComponent | null | undefined,
  options?: { hasDisabledPorts?: boolean },
): boolean {
  if (isRoutingDisabledWithinSubcircuit(trace, subcircuitRoot)) {
    return true
  }
  if (options?.hasDisabledPorts === false) {
    return false
  }

  let ports: Port[] = []
  try {
    ports = trace._findConnectedPorts().ports ?? []
  } catch {
    return false
  }
  if (ports.length === 0) return false

  const enabledPorts = ports.filter(
    (port) => !isRoutingDisabledWithinSubcircuit(port, subcircuitRoot),
  )
  if (enabledPorts.length === ports.length) return false
  if (enabledPorts.length === 0) return true

  const connectedNets = trace._findConnectedNets().nets
  if (connectedNets.length === 0 && enabledPorts.length < 2) {
    return true
  }

  return false
}
