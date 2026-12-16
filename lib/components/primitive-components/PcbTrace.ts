import { type PcbTraceRoutePoint, pcb_trace_route_point } from "circuit-json"
import { applyToPoint } from "transformation-matrix"
import { z } from "zod"
import { createNetsFromProps } from "lib/utils/components/createNetsFromProps"
import type { Net } from "./Net"
import { getViaSpanLayers } from "lib/utils/getViaSpanLayers"
import { getViaDiameterDefaults } from "lib/utils/pcbStyle/getViaDiameterDefaults"
import { PrimitiveComponent } from "../base-components/PrimitiveComponent"

export const pcbTraceProps = z.object({
  route: z.array(pcb_trace_route_point),
  connectsTo: z
    .string()
    .regex(/^net\.[^\s.]+$/)
    .optional(),
  source_trace_id: z.string().optional(),
})

export type PcbTraceProps = z.infer<typeof pcbTraceProps>

export class PcbTrace extends PrimitiveComponent<typeof pcbTraceProps> {
  pcb_trace_id: string | null = null
  // Imported footprints can already supply the physical via as a pcb_via.
  _materializedRouteViaIndices = new Set<number>()
  // Marks radiating copper created by Antenna, never its feed connection.
  isAntennaTrace = false
  isPcbPrimitive = true

  get config() {
    return {
      componentName: "PcbTrace",
      zodProps: pcbTraceProps,
    }
  }

  doInitialCreateNetsFromProps(): void {
    if (this._parsedProps.connectsTo) {
      createNetsFromProps(this, [this._parsedProps.connectsTo])
    }
  }

  private getSourceTraceId() {
    const { connectsTo, source_trace_id } = this._parsedProps
    if (!connectsTo) return source_trace_id
    const subcircuit = this.getSubcircuit()
    const net = subcircuit.selectOne(connectsTo, { type: "net" }) as Net | null
    const netId = net?.source_net_id
    if (!netId) {
      this.renderError(
        `Could not find net for PCB trace selector "${connectsTo}"`,
      )
      return
    }
    const { db } = this.root!
    // Reuse an unambiguous connection. A net with multiple logical traces
    // needs a net-only record so we don't pick an arbitrary pair of ports.
    const matches = db.source_trace
      .list()
      .filter(
        (trace) =>
          trace.connected_source_net_ids.length === 1 &&
          trace.connected_source_net_ids[0] === netId,
      )
    const existing =
      matches.length === 1
        ? matches[0]
        : matches.find((trace) => trace.connected_source_port_ids.length === 0)
    return (
      existing?.source_trace_id ??
      db.source_trace.insert({
        connected_source_port_ids: [],
        connected_source_net_ids: [netId],
        display_name: connectsTo,
        subcircuit_id: subcircuit.subcircuit_id ?? undefined,
      }).source_trace_id
    )
  }

  doInitialPcbPrimitiveRender(): void {
    if (this.root?.pcbDisabled) return
    const { db } = this.root!
    const { _parsedProps: props } = this
    const container = this.getPrimitiveContainer()!
    const subcircuit = this.getSubcircuit()

    // Apply parent transformation to each point in the route
    const { isFlipped, maybeFlipLayer } = this._getPcbPrimitiveFlippedHelpers()
    const parentTransform = this._computePcbGlobalTransformBeforeLayout()

    const transformedRoute = props.route.map((point) => {
      if (point.route_type === "wire") {
        const { x, y, ...restOfPoint } = point
        const transformedPoint = applyToPoint(parentTransform, { x, y })
        return {
          ...restOfPoint,
          ...transformedPoint,
          layer: maybeFlipLayer(point.layer),
        } as PcbTraceRoutePoint
      }

      if (point.route_type === "via") {
        const { x, y, ...restOfPoint } = point
        const transformedPoint = applyToPoint(parentTransform, { x, y })
        return {
          ...restOfPoint,
          ...transformedPoint,
          from_layer: maybeFlipLayer(point.from_layer),
          to_layer: maybeFlipLayer(point.to_layer),
          tented_on_top: isFlipped
            ? point.tented_on_bottom
            : point.tented_on_top,
          tented_on_bottom: isFlipped
            ? point.tented_on_top
            : point.tented_on_bottom,
        } as PcbTraceRoutePoint
      }

      return {
        ...point,
        start: applyToPoint(parentTransform, point.start),
        end: applyToPoint(parentTransform, point.end),
        start_layer: maybeFlipLayer(point.start_layer),
        end_layer: maybeFlipLayer(point.end_layer),
      } as PcbTraceRoutePoint
    })

    const pcb_trace = db.pcb_trace.insert({
      pcb_component_id: container.pcb_component_id!,
      source_trace_id: this.getSourceTraceId(),
      route: transformedRoute,
      is_antenna_trace: this.isAntennaTrace,
      subcircuit_id: subcircuit?.subcircuit_id ?? undefined,
      pcb_group_id: this.getGroup()?.pcb_group_id ?? undefined,
    })
    this.pcb_trace_id = pcb_trace.pcb_trace_id

    const { holeDiameter, padDiameter } = getViaDiameterDefaults(
      this.getInheritedMergedProperty("pcbStyle"),
    )
    for (const [routeIndex, point] of transformedRoute.entries()) {
      if (point.route_type !== "via") continue
      if (this._materializedRouteViaIndices.has(routeIndex)) continue
      db.pcb_via.insert({
        pcb_trace_id: pcb_trace.pcb_trace_id,
        x: point.x,
        y: point.y,
        hole_diameter: point.hole_diameter ?? holeDiameter,
        outer_diameter: point.outer_diameter ?? padDiameter,
        layers: getViaSpanLayers({
          fromLayer: point.from_layer,
          toLayer: point.to_layer,
          layerCount: subcircuit._getSubcircuitLayerCount(),
        }),
        from_layer: point.from_layer,
        to_layer: point.to_layer,
        tented_on_top: point.tented_on_top,
        tented_on_bottom: point.tented_on_bottom,
        subcircuit_id: pcb_trace.subcircuit_id,
        pcb_group_id: pcb_trace.pcb_group_id,
      })
    }
  }

  getPcbSize(): { width: number; height: number } {
    const bounds = this._getPcbLocalBoundsBeforeLayout()
    return {
      width: bounds.right - bounds.left,
      height: bounds.top - bounds.bottom,
    }
  }

  /**
   * The route points are authored in the containing footprint's right-handed
   * local PCB frame: +X right, +Y toward the top of the board, +Z above the
   * board, with coordinates and widths in mm.
   */
  _getPcbLocalBoundsBeforeLayout(): {
    left: number
    right: number
    top: number
    bottom: number
  } {
    const { _parsedProps: props } = this
    if (!props.route || props.route.length === 0) {
      return { left: 0, right: 0, top: 0, bottom: 0 }
    }

    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity

    for (const point of props.route) {
      if (point.route_type === "through_pad") {
        minX = Math.min(minX, point.start.x, point.end.x)
        maxX = Math.max(maxX, point.start.x, point.end.x)
        minY = Math.min(minY, point.start.y, point.end.y)
        maxY = Math.max(maxY, point.start.y, point.end.y)
      } else {
        minX = Math.min(minX, point.x)
        maxX = Math.max(maxX, point.x)
        minY = Math.min(minY, point.y)
        maxY = Math.max(maxY, point.y)
      }

      if (point.route_type === "wire") {
        minX = Math.min(minX, point.x - point.width / 2)
        maxX = Math.max(maxX, point.x + point.width / 2)
        minY = Math.min(minY, point.y - point.width / 2)
        maxY = Math.max(maxY, point.y + point.width / 2)
      } else if (point.route_type === "through_pad") {
        minX = Math.min(
          minX,
          point.start.x - point.width / 2,
          point.end.x - point.width / 2,
        )
        maxX = Math.max(
          maxX,
          point.start.x + point.width / 2,
          point.end.x + point.width / 2,
        )
        minY = Math.min(
          minY,
          point.start.y - point.width / 2,
          point.end.y - point.width / 2,
        )
        maxY = Math.max(
          maxY,
          point.start.y + point.width / 2,
          point.end.y + point.width / 2,
        )
      }
    }

    if (
      minX === Infinity ||
      maxX === -Infinity ||
      minY === Infinity ||
      maxY === -Infinity
    ) {
      return { left: 0, right: 0, top: 0, bottom: 0 }
    }

    return {
      left: minX,
      right: maxX,
      top: maxY,
      bottom: minY,
    }
  }
}
