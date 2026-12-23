import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("only the capacitor wired to a local supply pin gets a decoupling limit", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board routingDisabled schematicDisabled>
      <subcircuit name="Local" pcbX={-6}>
        <chip name="U1" footprint="soic8" pinLabels={{ pin1: "VDD" }} />
        <capacitor name="C1" capacitance="100nF" footprint="0402" pcbX={5} />
        <trace from="C1.pos" to="U1.missing" />
        <trace path={[".U1 > .VDD", ".C1 > .pos"]} />
        <trace name="localReturn" from="C1.neg" to="net.GND" />
      </subcircuit>
      <subcircuit name="Shared" pcbX={6}>
        <capacitor name="C1" capacitance="100nF" footprint="0402" />
        <trace from="C1.pos" to="net.VDD" />
        <trace name="sharedReturn" from="C1.neg" to="net.GND" />
      </subcircuit>
    </board>,
  )
  circuit.render()

  expect(circuit.db.source_trace_not_connected_error.list()).toMatchObject([
    { selectors_not_found: ["U1.missing"] },
  ])
  const traces = circuit.db.source_trace
  expect(traces.getWhere({ name: "localReturn" })!.max_length).toBe(1)
  expect(traces.getWhere({ name: "sharedReturn" })!.max_length).toBeUndefined()
})
