import { expect, test } from "bun:test"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("minTraceClearance belongs to the selected path and pin on a shared net", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board routingDisabled>
      <resistor name="R1" resistance="1k" footprint="0402" pcbX={-3} />
      <resistor name="R2" resistance="1k" footprint="0402" />
      <resistor name="R3" resistance="1k" footprint="0402" pcbX={3} />
      <trace name="HV" from="R1.pin1" to="R2.pin1" minTraceClearance="0.8mm" />
      <trace from="R1.pin1" to="net.VIN" />
      <trace
        name="branch"
        from="R3.pin1"
        to="net.VIN"
        minTraceClearance="0.5mm"
      />
      <trace name="zero" from="R2.pin2" to="R3.pin2" minTraceClearance={0} />
    </board>,
  )
  circuit.render()
  const json = circuit.getCircuitJson()
  const traces = json.filter((element) => element.type === "source_trace")
  const hv = traces.find((trace) => trace.name === "HV")!
  expect(hv.min_trace_clearance).toBe(0.8)
  const { connections } = getSimpleRouteJsonFromCircuitJson({
    circuitJson: json,
  }).simpleRouteJson
  const pair = connections.find(
    (c) => c.source_trace_id === hv.source_trace_id,
  )!
  expect(pair.minTraceClearance).toBe(0.8)
  expect(pair.path).toEqual(pair.pointsToConnect.map((point) => point.pointId!))
  const net = connections.find((c) => c.name === pair.netConnectionName)!
  expect(net).toBeDefined()
  expect(net).not.toHaveProperty("minTraceClearance")
  const branch = traces.find((trace) => trace.name === "branch")!
  const pin = connections.find(
    (c) => c.source_trace_id === branch.source_trace_id,
  )!
  expect(pin.minTraceClearance).toBe(0.5)
  expect(pin.pointsToConnect).toHaveLength(1)
  expect(pin.netConnectionName).toBe(net.name)
  const zero = traces.find((trace) => trace.name === "zero")!
  expect(zero.min_trace_clearance).toBe(0)
  expect(
    connections.find((c) => c.source_trace_id === zero.source_trace_id)
      ?.minTraceClearance,
  ).toBe(0)
})
