import { expect, test } from "bun:test"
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
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    circuitJson: circuit.getCircuitJson(),
  })
  expect(simpleRouteJson.layerDepths).toEqual({
    top: expect.closeTo(0.03274, 6),
    inner1: expect.closeTo(0.15724, 6),
    inner2: expect.closeTo(1.43744, 6),
    bottom: expect.closeTo(1.56194, 6),
  })
})
