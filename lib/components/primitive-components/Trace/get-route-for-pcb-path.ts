import type { PcbPath } from "@tscircuit/props"
import type { LayerRef, PcbTraceRoutePoint } from "circuit-json"
import { applyToPoint, identity } from "transformation-matrix"
import type { Port } from "../Port"
import type { Trace } from "./Trace"
import { getPcbSelectorErrorForTracePort } from "./getPcbSelectorErrorForTracePort"

interface GetRouteForPcbPathInput {
  trace: Trace
  path: PcbPath
  pathIndex: number
  anchorPort: Port
  width: number
}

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
  pathIndex,
  anchorPort,
  width,
}: GetRouteForPcbPathInput): PcbTraceRoutePoint[] | undefined => {
  const { db } = trace.root!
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
        db.pcb_trace_error.insert({
          error_type: "pcb_trace_error",
          source_trace_id: trace.source_trace_id!,
          message: `Could not resolve pcbPaths selector "${point}" for ${trace}`,
          pcb_trace_id: trace.pcb_trace_id!,
          pcb_component_ids: [],
          pcb_port_ids: [],
        })
        return
      }
      const pcbTargetError = getPcbSelectorErrorForTracePort(
        point,
        resolvedPort,
      )
      if (pcbTargetError) {
        db.pcb_trace_error.insert({
          error_type: "pcb_trace_error",
          source_trace_id: trace.source_trace_id!,
          message: pcbTargetError,
          pcb_trace_id: trace.pcb_trace_id!,
          pcb_component_ids: [],
          pcb_port_ids: [],
        })
        return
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
      db.pcb_trace_error.insert({
        error_type: "pcb_trace_error",
        source_trace_id: trace.source_trace_id!,
        message: `pcbPaths[${pathIndex}] for ${trace.getDisplayName()} has no shared copper layer between its ports. Add an explicit via to change layers.`,
        pcb_trace_id: trace.pcb_trace_id!,
        pcb_component_ids: [],
        pcb_port_ids: pathPorts.map((port) => port.pcb_port_id!),
        subcircuit_id: subcircuit.subcircuit_id ?? undefined,
      })
      return
    }
    for (const point of route) {
      if (point.route_type === "wire") point.layer = sharedLayer
    }
  }

  return route
}
