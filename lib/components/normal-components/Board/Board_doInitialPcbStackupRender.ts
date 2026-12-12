import {
  getJlcStackup,
  jlcStackups,
} from "@tscircuit/jlcpcb-manufacturing-specs"
import type { PcbBoard } from "circuit-json"
import type { Board } from "./Board"

export function Board_doInitialPcbStackupRender(
  board: Board,
  importedPcbBoard: PcbBoard | undefined,
): void {
  const { db } = board.root!
  const { pcb_board_id, subcircuit_id } = board
  if (!pcb_board_id || db.pcb_stackup.getWhere({ pcb_board_id })) return

  // Imported stackups take precedence and must use the new board ID.
  const importedStackup = board._parsedProps.circuitJson?.find(
    (element) =>
      element.type === "pcb_stackup" &&
      element.pcb_board_id === importedPcbBoard?.pcb_board_id,
  )
  let layers = importedStackup?.layers
  let platedHoleCopperThickness = importedStackup?.plated_hole_copper_thickness
  if (!layers) {
    const {
      num_layers,
      thickness: boardThickness,
      material = "fr4",
    } = importedPcbBoard ?? db.pcb_board.get(pcb_board_id)!
    const { fabricatorPreset } = board._parsedProps
    // The default construction table only applies to FR-4 boards.
    if (!fabricatorPreset && material !== "fr4") return

    const thickness = boardThickness ?? board.boardThickness
    // All current presets, including the implicit jlcpcb_standard, share this table.
    const jlcStackup = getJlcStackup({ num_layers, thickness, material })
    layers = jlcStackup?.layers
    platedHoleCopperThickness = jlcStackup?.plated_hole_copper_thickness
    if (!layers) {
      // Explain why the preset produced no stackup instead of silently
      // omitting it, e.g. a 2-layer 1.5mm board.
      const supportedThicknesses = [
        ...new Set(
          jlcStackups
            .filter(
              (stackup) =>
                stackup.num_layers === num_layers &&
                stackup.material === material,
            )
            .map((stackup) => stackup.thickness),
        ),
      ].sort((a, b) => a - b)
      const presetLabel = fabricatorPreset
        ? `fabricatorPreset "${fabricatorPreset}"`
        : 'Default fabricatorPreset "jlcpcb_standard"'
      const boardType = `${num_layers}-layer ${material}`
      const construction = `${num_layers}-layer ${thickness}mm ${material}`
      const message = [
        `${presetLabel} has no stackup template for a ${construction} board, so no pcb_stackup was emitted.`,
      ]

      if (supportedThicknesses.length === 0) {
        message.push(`No ${boardType} stackups are supported.`)
      } else {
        const options = supportedThicknesses.map((mm) => `${mm}mm`).join(", ")
        message.push(`Supported thicknesses for ${boardType}: ${options}.`)
        message.push("Set thickness on <board> to one of these.")
      }

      db.source_property_ignored_warning.insert({
        source_component_id: board.source_group_id ?? "",
        property_name: "fabricatorPreset",
        error_type: "source_property_ignored_warning",
        subcircuit_id: subcircuit_id ?? undefined,
        message: message.join(" "),
      })
    }
  }
  if (!layers) return

  db.pcb_stackup.insert({
    plated_hole_copper_thickness: platedHoleCopperThickness,
    pcb_board_id,
    subcircuit_id: subcircuit_id ?? undefined,
    layers: structuredClone(layers),
  })
}
