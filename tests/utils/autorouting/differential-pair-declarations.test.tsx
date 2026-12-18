import { expect, test } from "bun:test"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("constraints on both endpoints and the named traces describe one routed pair", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={24} height={14} routingDisabled schematicDisabled>
      <chip name="U1" footprint="soic8" pcbX={-6} />
      <chip name="U2" footprint="soic8" pcbX={6} />
      <trace name="P" from="U1.pin1" to="U2.pin1" />
      <trace name="N" from="U1.pin2" to="U2.pin2" />
      <differentialpair
        positiveConnection="U1.pin1"
        negativeConnection="U1.pin2"
        maxUncoupledLength="0.5mm"
      />
      <differentialpair
        positiveConnection="U2.pin1"
        negativeConnection="U2.pin2"
        pcbTraceGap="0.22mm"
      />
      <differentialpair
        name="USB"
        positiveConnection="P"
        negativeConnection="N"
        maxLengthSkew="0.02mm"
      />
    </board>,
  )
  circuit.render()
  expect(circuit.db.source_bus.list()).toHaveLength(1)
  const live = getSimpleRouteJsonFromCircuitJson({
    db: circuit.db,
    subcircuitComponent: circuit.firstChild!,
  }).simpleRouteJson
  const restored = getSimpleRouteJsonFromCircuitJson({
    circuitJson: JSON.parse(JSON.stringify(circuit.getCircuitJson())),
  }).simpleRouteJson
  expect(live.differentialPairs).toEqual([
    {
      connectionNames: ["source_trace_0", "source_trace_1"],
      lengthTolerance: 0.02,
      traceGap: 0.22,
      maxUncoupledLength: 0.5,
    },
  ])
  expect(restored.differentialPairs).toEqual(live.differentialPairs)
})
