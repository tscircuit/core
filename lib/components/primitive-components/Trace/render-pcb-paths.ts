import type { PcbPath } from "@tscircuit/props"
import type { LayerRef } from "circuit-json"
import { getViaSpanLayers } from "lib/utils/getViaSpanLayers"
import { getOwningPanel } from "lib/utils/panels/get-owning-panel"
import { getViaDiameterDefaults } from "../../../utils/pcbStyle/getViaDiameterDefaults"
import type { Port } from "../Port"
import type { Trace } from "./Trace"
import { getRouteForPcbPath } from "./get-route-for-pcb-path"
import { insertPcbPathError } from "./insert-pcb-path-error"
import { insertPcbPathViaContactErrors } from "./insert-pcb-path-via-contact-errors"
import { insertPcbPathViaPolicyErrors } from "./insert-pcb-path-via-policy-errors"
import { getTraceLength } from "./trace-utils/compute-trace-length"

interface RenderPcbPathsInput {
  trace: Trace
  paths: PcbPath[]
  ports: Port[]
  portsWithSelectors: Array<{ selector: string; port: Port }>
  width: number
}

export const renderPcbPaths = ({
  trace,
  paths,
  ports,
  portsWithSelectors,
  width,
}: RenderPcbPathsInput): void => {
  const { db } = trace.root!
  const { pcbPathRelativeTo } = trace._parsedProps
  const subcircuit = trace.getSubcircuit()
  let anchorPort = pcbPathRelativeTo
    ? portsWithSelectors.find(({ selector }) => selector === pcbPathRelativeTo)
        ?.port
    : undefined
  if (!anchorPort && pcbPathRelativeTo) {
    anchorPort = subcircuit.selectOne(pcbPathRelativeTo, { type: "port" }) as
      | Port
      | undefined
  }
  anchorPort ??= ports[0]
  if (!anchorPort) {
    db.source_trace_not_connected_error.insert({
      error_type: "source_trace_not_connected_error",
      source_trace_id: trace.source_trace_id ?? undefined,
      subcircuit_id: subcircuit.subcircuit_id ?? undefined,
      message: "pcbPaths requires a connected port or pcbPathRelativeTo port",
    })
    return
  }

  const pcbStyle = trace.getInheritedMergedProperty("pcbStyle")
  const { holeDiameter, padDiameter } = getViaDiameterDefaults(pcbStyle)
  const connectivityMapKey =
    trace.subcircuit_connectivity_map_key ??
    db.source_trace.get(trace.source_trace_id!)?.subcircuit_connectivity_map_key

  for (const [pathIndex, path] of paths.entries()) {
    const result = getRouteForPcbPath({
      trace,
      path,
      anchorPort,
      width,
    })
    if ("error" in result) {
      insertPcbPathError({ trace, error: result.error, pathIndex })
      continue
    }
    const { route } = result
    if (route.length < 2) continue

    const pcbTrace = db.pcb_trace.insert({
      route,
      is_antenna_trace: trace.isAntennaTrace,
      source_trace_id: trace.source_trace_id!,
      subcircuit_id: subcircuit.subcircuit_id ?? undefined,
      pcb_group_id: trace.getGroup()?.pcb_group_id ?? undefined,
      pcb_panel_id: getOwningPanel(trace)?.pcb_panel_id ?? undefined,
      trace_length: getTraceLength(route),
    })
    trace.pcb_trace_id ??= pcbTrace.pcb_trace_id

    for (const point of route) {
      if (point.route_type !== "via") continue
      const fromLayer = point.from_layer as LayerRef
      const toLayer = point.to_layer as LayerRef
      db.pcb_via.insert({
        pcb_trace_id: pcbTrace.pcb_trace_id,
        x: point.x,
        y: point.y,
        hole_diameter: holeDiameter,
        outer_diameter: padDiameter,
        layers: getViaSpanLayers({
          fromLayer,
          toLayer,
          layerCount: subcircuit._getSubcircuitLayerCount(),
        }),
        from_layer: fromLayer,
        to_layer: toLayer,
        subcircuit_id: subcircuit.subcircuit_id ?? undefined,
        pcb_group_id: trace.getGroup()?.pcb_group_id ?? undefined,
        pcb_panel_id: getOwningPanel(trace)?.pcb_panel_id ?? undefined,
        subcircuit_connectivity_map_key: connectivityMapKey,
      })
    }
    insertPcbPathViaContactErrors({ trace, pcbTrace, ports, pathIndex })
    trace._insertErrorIfTraceIsOutsideBoard(route, ports)
    insertPcbPathViaPolicyErrors({ trace, pcbTrace, path, ports, pathIndex })
  }
  trace._portsRoutedOnPcb = ports
}
