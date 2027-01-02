import { expect, test } from "bun:test"
import type { Trace } from "lib/components/primitive-components/Trace/Trace"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a supply trace moved during SourceRender gives the next capacitor its decoupling limit", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board routingDisabled schematicDisabled>
      <chip name="U1" footprint="soic8" pinLabels={{ pin1: "VDD" }} />
      <capacitor name="C1" capacitance="1uF" footprint="0402" pcbX={-5} />
      <capacitor name="C2" capacitance="100nF" footprint="0402" pcbX={5} />
      <trace from="C1.pin1" to="U1.VDD" />
      <trace from="C2.pin2" to="net.GND" />
    </board>,
  )

  const firstCapacitor = circuit.selectOne(".C1")!
  const supply = circuit.selectOne("trace") as Trace
  circuit.on("renderable:renderLifecycle:SourceRender:end", ({ renderId }) => {
    if (renderId === firstCapacitor._renderId) {
      supply.setProps({ from: "C2.pin1", to: "U1.VDD" })
    }
  })
  circuit.render()

  expect(circuit.db.source_trace.list()).toMatchObject([
    { display_name: "C2.pin1 to U1.VDD", max_length: 1 },
    { display_name: "C2.pin2 to net.GND", max_length: 1 },
  ])
})
