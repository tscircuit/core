import { expect, test } from "bun:test"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a third external terminal warns even when the selected contact has a local tie", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={24} height={14} routingDisabled schematicDisabled>
      <chip name="J1" footprint="soic8" pcbX={-7} />
      <differentialpair
        positiveConnection=".J1 > .pin1"
        negativeConnection=".J1 > .pin2"
      />
      <chip name="U1" footprint="soic8" />
      <testpoint name="TP1" footprintVariant="pad" pcbX={7} />
      <trace from="J1.pin3" to="J1.pin1" />
      <trace from="J1.pin1" to="U1.pin1" />
      <trace from="U1.pin1" to="TP1.pin1" />
      <trace from="J1.pin2" to="U1.pin2" />
    </board>,
  )
  circuit.render()
  const warnings = circuit.db.source_property_ignored_warning.list()
  expect(warnings).toHaveLength(1)
  expect(warnings[0]?.message).toContain("found 3")
  expect(warnings[0]?.message).toContain(".TP1")
  expect(circuit.db.source_bus.list()).toEqual([])
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    db: circuit.db,
    subcircuitComponent: circuit.firstChild!,
  })
  expect(simpleRouteJson.differentialPairs).toBeUndefined()
})
