import { expect, test } from "bun:test"
import { getBusLanesInputFromSrj } from "lib/utils/autorouting/get-bus-lanes-input-from-srj"
import { getCircuitJsonForLiveRouting } from "lib/utils/autorouting/get-circuit-json-for-live-routing"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("the routing input locates each copper center in the board stackup", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board
      width={20}
      height={16}
      layers={4}
      fabricatorPreset="jlcpcb_standard"
      schematicDisabled
    />,
  )
  await circuit.renderUntilSettled()
  circuit.firstChild!.setProps({ width: 21 })
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    circuitJson: getCircuitJsonForLiveRouting(circuit),
  })
  expect(simpleRouteJson.layerDepths).toEqual({
    top: expect.closeTo(0.03274, 6),
    inner1: expect.closeTo(0.15724, 6),
    inner2: expect.closeTo(1.43744, 6),
    bottom: expect.closeTo(1.56194, 6),
  })
  const bus = getBusLanesInputFromSrj(simpleRouteJson)
  expect(bus.layerDepths).toEqual(simpleRouteJson.layerDepths)
  expect(bus.estimatedViaLength).toBeUndefined()

  const unprofiled = getBusLanesInputFromSrj({
    ...simpleRouteJson,
    layerDepths: undefined,
  })
  expect(unprofiled.estimatedViaLength).toBe(1.6)
})
