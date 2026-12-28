import { expect, test } from "bun:test"
import { jlc04161h3313Stackup } from "@tscircuit/jlcpcb-manufacturing-specs"
import { convertCircuitJsonToPcbStackupSvg } from "circuit-to-svg"
import { getCircuitJsonForLiveRouting } from "lib/utils/autorouting/get-circuit-json-for-live-routing"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a supported FR-4 board emits a stackup by default", async () => {
  const { circuit } = getTestFixture()
  circuit.add(<board width={20} height={20} layers={4} thickness={1.6} />)
  await circuit.renderUntilSettled()

  const [board] = circuit.db.pcb_board.list()
  const circuitJson = circuit.getCircuitJson()
  expect(circuit.db.pcb_stackup.list()).toMatchObject([
    {
      pcb_board_id: board!.pcb_board_id,
      layers: jlc04161h3313Stackup.layers,
      plated_hole_copper_thickness:
        jlc04161h3313Stackup.plated_hole_copper_thickness,
    },
  ])
  const svg = convertCircuitJsonToPcbStackupSvg(circuitJson, {
    includeVersion: false,
  })
  await expect(svg).toMatchSvgSnapshot(import.meta.path)

  const { simpleRouteJson: liveRouteJson } = getSimpleRouteJsonFromCircuitJson({
    circuitJson: getCircuitJsonForLiveRouting(circuit),
  })
  expect(liveRouteJson.layerDepths).toBeUndefined()

  const { simpleRouteJson: exportedRouteJson } =
    getSimpleRouteJsonFromCircuitJson({
      circuitJson: structuredClone(circuitJson),
    })
  expect(exportedRouteJson.layerDepths).toHaveProperty("inner1")
})
