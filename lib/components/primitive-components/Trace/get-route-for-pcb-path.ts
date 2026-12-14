import type { PcbPath } from "@tscircuit/props"
import type { LayerRef, PcbTraceRoutePoint } from "circuit-json"
import { applyToPoint, identity } from "transformation-matrix"
import type { Port } from "../Port"
import type { Trace } from "./Trace"
import { getPcbSelectorErrorForTracePort } from "./getPcbSelectorErrorForTracePort"

interface GetRouteForPcbPathInput {
  trace: Trace
  path: PcbPath
  anchorPort: Port
  width: number
}

export type PcbPathRouteError =
  | { type: "unresolved_selector"; selector: string }
  | { type: "invalid_selector"; message: string }
  | { type: "no_shared_copper_layer"; ports: Port[] }

type PcbPathRouteResult =
  | { route: PcbTraceRoutePoint[] }
  | { error: PcbPathRouteError }

/**
 * Numeric path entries are points in a right-handed local PCB frame measured
 * in millimetres (+X right, +Y top), so the local-to-board transform includes
 * translation. The local frame belongs to the anchor footprint, or to the
 * containing subcircuit for inflated Circuit JSON. Selector entries are
 * already points in the right-handed board-world frame and remain unchanged.
 */
export const getRouteForPcbPath = ({
  trace,
  path,
  anchorPort,
  width,
}: GetRouteForPcbPathInput): PcbPathRouteResult => {
  const subcircuit = trace.getSubcircuit()
  const pcbPathLocalToBoardTransform = subcircuit._isInflatedFromCircuitJson
    ? trace._computePcbGlobalTransformBeforeLayout()
    : (anchorPort._computePcbGlobalTransformBeforeLayout?.() ?? identity())
  let currentLayer = (anchorPort.getAvailablePcbLayers()[0] ??
    "top") as LayerRef
  const route: PcbTraceRoutePoint[] = []
  const pathPorts: Port[] = []

  for (const [index, point] of path.entries()) {
    if (typeof point === "string") {
      const resolvedPort = subcircuit.selectOne(point, { type: "port" }) as
        | Port
        | undefined
      if (!resolvedPort) {
        return { error: { type: "unresolved_selector", selector: point } }
      }
      const pcbTargetError = getPcbSelectorErrorForTracePort(
        point,
        resolvedPort,
      )
      if (pcbTargetError) {
        return { error: { type: "invalid_selector", message: pcbTargetError } }
      }
      pathPorts.push(resolvedPort)
      if (index === 0) {
        currentLayer = (resolvedPort.getAvailablePcbLayers()[0] ??
          currentLayer) as LayerRef
      }
      const position = resolvedPort._getGlobalPcbPositionAfterLayout()
      route.push({
        route_type: "wire",
        x: position.x,
        y: position.y,
        width,
        layer: currentLayer,
        ...(index === 0
          ? { start_pcb_port_id: resolvedPort.pcb_port_id! }
          : {}),
        ...(index === path.length - 1
          ? { end_pcb_port_id: resolvedPort.pcb_port_id! }
          : {}),
      })
      continue
    }

    const position = applyToPoint(pcbPathLocalToBoardTransform, {
      x: point.x as number,
      y: point.y as number,
    })
    if (point.via) {
      const fromLayer = (point.fromLayer ?? currentLayer) as LayerRef
      const toLayer = (point.toLayer ?? currentLayer) as LayerRef
      route.push({
        route_type: "via",
        x: position.x,
        y: position.y,
        from_layer: fromLayer,
        to_layer: toLayer,
      })
      currentLayer = toLayer
    } else {
      route.push({
        route_type: "wire",
        x: position.x,
        y: position.y,
        width,
        layer: currentLayer,
      })
    }
  }

  const hasVia = path.some((point) => typeof point !== "string" && point.via)
  // Independent paths constrain only their own selector ports. Coordinate-only
  // paths keep the anchor layer; explicit vias keep their saved transitions.
  if (!hasVia && pathPorts.length > 0) {
    const sharedLayer = pathPorts[0]
      .getAvailablePcbLayers()
      .find((layer) =>
        pathPorts.every((port) => port.getAvailablePcbLayers().includes(layer)),
      )
    if (!sharedLayer) {
      return { error: { type: "no_shared_copper_layer", ports: pathPorts } }
    }
    for (const point of route) {
      if (point.route_type === "wire") point.layer = sharedLayer
    }
  }

  return { route }
}
