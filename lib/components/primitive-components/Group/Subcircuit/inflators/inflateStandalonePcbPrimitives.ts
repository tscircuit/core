import { createComponentsFromCircuitJson } from "lib/utils/createComponentsFromCircuitJson"
import type { InflatorContext } from "../InflatorFn"

/**
 * Inflates standalone PCB primitives (silkscreen, fab notes, pcb notes, etc.)
 * that are placed directly on the board without being associated with a component.
 */
export function inflateStandalonePcbPrimitives(
  inflatorContext: InflatorContext,
) {
  const { injectionDb, subcircuit, groupsMap } = inflatorContext

  // Get all elements that are standalone primitives
  const standalonePrimitiveTypes = [
    "pcb_silkscreen_rect",
    "pcb_silkscreen_circle",
    "pcb_silkscreen_line",
    "pcb_silkscreen_path",
    "pcb_silkscreen_text",
    "pcb_fabrication_note_text",
    "pcb_fabrication_note_path",
    "pcb_fabrication_note_rect",
    "pcb_note_text",
    "pcb_note_rect",
    "pcb_note_path",
    "pcb_note_line",
    "pcb_via",
    "pcb_hole",
    "pcb_plated_hole",
    "pcb_cutout",
    "pcb_soldermask_opening",
    "pcb_solder_paste",
    "pcb_trace",
  ]

  const standalonePrimitives = injectionDb.toArray().filter((elm) => {
    if (!standalonePrimitiveTypes.includes(elm.type)) return false
    if (elm.type === "pcb_trace") {
      // A trace with a source_trace is rebuilt by inflateSourceTrace. One
      // without (e.g. from <pcbtrace>) is only copper and has to be kept here
      if (
        elm.source_trace_id &&
        injectionDb.source_trace.get(elm.source_trace_id)
      )
        return false
      return elm.pcb_component_id === null || elm.pcb_component_id === undefined
    }
    if (elm.type === "pcb_via") {
      if (!elm.pcb_trace_id) return true

      const pcbTrace = injectionDb.pcb_trace.get(elm.pcb_trace_id)
      const sourceTraceId = pcbTrace?.source_trace_id
      const isHandledByInflatedTrace =
        sourceTraceId &&
        injectionDb.source_trace.get(sourceTraceId) &&
        pcbTrace?.route.some(
          (point) =>
            point.route_type === "via" &&
            Math.abs(point.x - elm.x) < 0.0001 &&
            Math.abs(point.y - elm.y) < 0.0001,
        )

      return !isHandledByInflatedTrace
    }
    if (elm.type === "pcb_cutout") {
      // A cutout is a hole in the board itself: `pcb_cutout` has no
      // `pcb_component_id` field at all, so it is always standalone. The check
      // below requires the key to be present and would drop every cutout.
      return true
    }
    if (elm.type === "pcb_solder_paste") {
      return elm.pcb_component_id === undefined && !elm.pcb_smtpad_id
    }
    if (elm.type === "pcb_soldermask_opening") {
      return elm.pcb_component_id === undefined
    }
    // Check for null or undefined pcb_component_id
    return (
      "pcb_component_id" in elm &&
      (elm.pcb_component_id === null || elm.pcb_component_id === undefined)
    )
  })

  if (standalonePrimitives.length === 0) return

  // Create components from the standalone primitives
  const components = createComponentsFromCircuitJson(
    {
      componentName: "",
      componentRotation: "0deg",
    },
    standalonePrimitives,
  )

  // Add all inflated components to the subcircuit
  for (const component of components) {
    subcircuit.add(component)
  }
}
