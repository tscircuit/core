import { expect, test } from "bun:test"
import { pcb_stackup, type PcbStackup } from "circuit-json"
import { getCircuitJsonForLiveRouting } from "lib/utils/autorouting/get-circuit-json-for-live-routing"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import {
  getBoardStackupFixture,
  getImportedBoardCircuitJson,
} from "tests/fixtures/get-board-stackup-fixture"

test("an imported stackup is preserved and reassociated without duplication", async () => {
  const stackup: PcbStackup = {
    type: "pcb_stackup",
    pcb_stackup_id: "pcb_stackup_imported",
    pcb_board_id: "pcb_board_imported",
    plated_hole_copper_thickness: 0.025,
    layers: [
      {
        layer_type: "soldermask",
        thickness: 0.015,
        dielectric_characteristics: [{ frequency_hz: 1e9, loss_tangent: 0 }],
      },
      { layer_type: "copper", layer: "top", thickness: 0.035 },
      {
        layer_type: "dielectric",
        thickness: 1.2,
        dielectric_characteristics: [
          { frequency_hz: 1e8, relative_permittivity: 4.5 },
          { frequency_hz: 1e9, relative_permittivity: 4.3, loss_tangent: 0.02 },
        ],
      },
      { layer_type: "copper", layer: "inner1", thickness: 0.0152 },
      { layer_type: "dielectric", thickness: 0.1, relative_permittivity: 4.1 },
      { layer_type: "copper", layer: "inner2", thickness: 0.0152 },
      { layer_type: "dielectric", thickness: 0.1, relative_permittivity: 4.1 },
      { layer_type: "copper", layer: "bottom", thickness: 0.035 },
    ],
  }
  const importedJson = [
    ...getImportedBoardCircuitJson({
      pcb_board_id: "pcb_board_imported",
      num_layers: 4,
      thickness: 1.6,
      material: "fr4",
    }),
    stackup,
  ]
  const originalJson = structuredClone(importedJson)
  for (const fabricatorPreset of [undefined, "jlcpcb_standard"] as const) {
    const circuit = await getBoardStackupFixture({
      circuitJson: importedJson,
      layers: 6,
      thickness: 1.2,
      material: "flex",
      fabricatorPreset,
    })
    const stackups = circuit.db.pcb_stackup.list()
    expect(stackups).toHaveLength(1)
    expect(pcb_stackup.parse(stackups[0]).layers).toEqual(stackup.layers)
    expect(stackups[0]).toMatchObject({
      pcb_board_id: circuit.db.pcb_board.list()[0]!.pcb_board_id,
      subcircuit_id: circuit.db.pcb_board.list()[0]!.subcircuit_id,
      layers: stackup.layers,
      plated_hole_copper_thickness: 0.025,
    })
    expect(stackups[0]!.pcb_board_id).not.toBe(stackup.pcb_board_id)
    expect(stackups[0]!.pcb_stackup_id).toEqual(expect.any(String))
    expect(stackups[0]!.pcb_stackup_id).not.toBe(stackup.pcb_stackup_id)
    expect(importedJson).toEqual(originalJson)
    const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
      circuitJson: getCircuitJsonForLiveRouting(circuit),
    })
    expect(simpleRouteJson.layerDepths?.inner1).toBeCloseTo(1.2576)
  }
})
