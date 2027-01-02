import { pointToSegmentDistance } from "@tscircuit/math-utils"
import type { PcbHoleCircle } from "circuit-json"
import type { RootCircuit } from "lib/RootCircuit"

/** Width (mm) the autorouter gives a panel trace without its own thickness. */
const DEFAULT_PANEL_TRACE_WIDTH = 0.15

/**
 * For each panel trace, the smallest copper-to-drill gap (mm, 3 decimals)
 * between its straight path from pad to pad, at its own width, and any
 * circular mouse-bite drill. A gap below 0.2 mm breaks drill clearance.
 */
export const getPanelTraceDrillClearances = (circuit: RootCircuit) => {
  const drills = circuit.db.pcb_hole
    .list()
    .filter((hole): hole is PcbHoleCircle => hole.hole_shape === "circle")
  return circuit.db.source_trace.list().map((sourceTrace) => {
    const [start, end] = sourceTrace.connected_source_port_ids.map(
      (sourcePortId) =>
        circuit.db.pcb_port.getWhere({ source_port_id: sourcePortId })!,
    )
    const traceHalfWidth =
      (sourceTrace.min_trace_thickness ?? DEFAULT_PANEL_TRACE_WIDTH) / 2
    const gaps = drills.map(
      (drill) =>
        pointToSegmentDistance(drill, start!, end!) -
        drill.hole_diameter / 2 -
        traceHalfWidth,
    )
    return {
      trace: sourceTrace.display_name,
      smallestDrillGap: Number(Math.min(...gaps).toFixed(3)),
    }
  })
}
