import type { PcbSmtPadRect } from "circuit-json"
import type { PickAndPlaceRow } from "circuit-json-to-pnp-csv"
import type { RootCircuit } from "lib/RootCircuit"
import {
  applyToPoint,
  applyToPoints,
  compose,
  rotateDEG,
  translate,
} from "transformation-matrix"

/**
 * Draw each part where the pick-and-place file puts it, as white numbered pad
 * outlines. The outlines cover the board's pads when the row is right.
 *
 * Supplier pads are points in the supplier's unrotated footprint (mm, +X right,
 * +Y up). The machine turns that footprint counter-clockwise by the row's
 * rotation and moves it to the row's position in the board frame (same units
 * and axes), so this only describes rows on the top layer.
 */
export const annotatePickAndPlaceParts = (
  circuit: Pick<RootCircuit, "db">,
  {
    pickAndPlaceRows,
    getSupplierPads,
  }: {
    pickAndPlaceRows: PickAndPlaceRow[]
    getSupplierPads: (supplierPartNumber: string) => PcbSmtPadRect[]
  },
) => {
  for (const { designator, mid_x, mid_y, rotation } of pickAndPlaceRows) {
    const supplierToBoardTransform = compose(
      translate(mid_x, mid_y),
      rotateDEG(rotation),
    )
    const [supplierPartNumber] = circuit.db.source_component.getWhere({
      name: designator,
    })!.supplier_part_numbers!.jlcpcb!

    for (const supplierPad of getSupplierPads(supplierPartNumber!)) {
      const { x, y, width, height, port_hints } = supplierPad
      circuit.db.pcb_note_path.insert({
        route: applyToPoints(supplierToBoardTransform, [
          { x: x - width / 2, y: y - height / 2 },
          { x: x + width / 2, y: y - height / 2 },
          { x: x + width / 2, y: y + height / 2 },
          { x: x - width / 2, y: y + height / 2 },
          { x: x - width / 2, y: y - height / 2 },
        ]),
        layer: "top",
        stroke_width: 0.12,
        color: "white",
      })
      circuit.db.pcb_note_text.insert({
        text: port_hints![0]!,
        anchor_position: applyToPoint(supplierToBoardTransform, { x, y }),
        anchor_alignment: "center",
        layer: "top",
        font: "tscircuit2024",
        font_size: 0.6,
        color: "white",
      })
    }
  }
}
