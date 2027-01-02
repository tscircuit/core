import { expect, test } from "bun:test"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("an unused component's declared pair needs no external wiring", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={24} height={14} routingDisabled schematicDisabled>
      <chip name="J1" footprint="soic8" pcbX={-7} />
      <differentialpair
        positiveConnection="J1.pin1"
        negativeConnection="J1.pin2"
      />
      <trace from="J1.pin3" to="J1.pin1" />
      <trace from="J1.pin4" to="J1.pin2" />
      <chip name="U1" footprint="soic8" pcbX={7} />
      <differentialpair
        positiveConnection="U1.pin1"
        negativeConnection="U1.pin2"
      />
    </board>,
  )
  circuit.render()
  expect(circuit.db.source_property_ignored_warning.list()).toEqual([])
  expect(circuit.db.source_bus.list()).toEqual([])
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    db: circuit.db,
    subcircuitComponent: circuit.firstChild!,
  })
  expect(simpleRouteJson.differentialPairs).toBeUndefined()
})
