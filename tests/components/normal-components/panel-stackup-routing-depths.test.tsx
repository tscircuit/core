import { expect, test } from "bun:test"
import { getCircuitJsonForLiveRouting } from "lib/utils/autorouting/get-circuit-json-for-live-routing"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("routing uses the selected board's stackup on a mixed panel", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <panel
      width={40}
      height={20}
      layoutMode="grid"
      col={2}
      panelizationMethod="none"
    >
      <board name="implicit" width={10} height={10} layers={4} />
      <board
        name="explicit"
        width={10}
        height={10}
        layers={4}
        fabricatorPreset="jlcpcb_standard"
      />
    </panel>,
  )
  await circuit.renderUntilSettled()

  const [implicitBoard, explicitBoard] = circuit.db.pcb_board.list()
  const [panel] = circuit.db.pcb_panel.list()
  const { simpleRouteJson: implicitRouteJson } =
    getSimpleRouteJsonFromCircuitJson({
      circuitJson: getCircuitJsonForLiveRouting(circuit),
      subcircuitComponent: circuit.firstChild!,
      subcircuit_id: implicitBoard!.subcircuit_id,
      pcb_panel_id: panel!.pcb_panel_id,
    })
  const { simpleRouteJson: explicitRouteJson } =
    getSimpleRouteJsonFromCircuitJson({
      circuitJson: getCircuitJsonForLiveRouting(circuit),
      subcircuitComponent: circuit.firstChild!,
      subcircuit_id: explicitBoard!.subcircuit_id,
      pcb_panel_id: panel!.pcb_panel_id,
    })

  expect(implicitRouteJson.layerDepths).toBeUndefined()
  expect(explicitRouteJson.layerDepths).toHaveProperty("inner1")
})
