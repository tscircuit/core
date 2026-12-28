import { expect, test } from "bun:test"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("manual copper carries its trace clearance into the next routing phase", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={14} height={8}>
      <testpoint
        name="TP1"
        pcbX={-2}
        footprintVariant="pad"
        padDiameter="0.4mm"
      />
      <testpoint
        name="TP2"
        pcbX={2}
        footprintVariant="pad"
        padDiameter="0.4mm"
      />
      <trace
        from="TP1.pin1"
        to="TP2.pin1"
        pcbPath={[]}
        minTraceClearance="0.6mm"
      />
    </board>,
  )
  circuit.render()
  expect(circuit.db.source_trace.list()).toHaveLength(1)
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    circuitJson: circuit.getCircuitJson(),
  })
  expect(simpleRouteJson.traces).toHaveLength(1)
  expect(simpleRouteJson.traces![0]!.minTraceClearance).toBe(0.6)
  expect(simpleRouteJson.connections).toHaveLength(0)
})
