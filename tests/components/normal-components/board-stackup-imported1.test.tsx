import { expect, test } from "bun:test"
import { jlc04161h3313Stackup } from "@tscircuit/jlcpcb-manufacturing-specs"
import { getCircuitJsonForLiveRouting } from "lib/utils/autorouting/get-circuit-json-for-live-routing"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import {
  getBoardStackupFixture,
  getImportedBoardCircuitJson,
} from "tests/fixtures/get-board-stackup-fixture"

test("an imported FR-4 board resolves its construction without a preset", async () => {
  const circuit = await getBoardStackupFixture({
    circuitJson: getImportedBoardCircuitJson({
      num_layers: 4,
      thickness: 1.6,
      material: "fr4",
    }),
  })
  const [board] = circuit.db.pcb_board.list()
  expect(circuit.db.pcb_stackup.list()).toMatchObject([
    {
      pcb_board_id: board!.pcb_board_id,
      layers: jlc04161h3313Stackup.layers,
      plated_hole_copper_thickness:
        jlc04161h3313Stackup.plated_hole_copper_thickness,
    },
  ])
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    circuitJson: getCircuitJsonForLiveRouting(circuit),
  })
  expect(simpleRouteJson.layerDepths).toBeUndefined()
})
