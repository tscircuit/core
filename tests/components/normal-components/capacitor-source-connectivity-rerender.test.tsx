import { expect, test } from "bun:test"
import type { Port } from "lib/components/primitive-components/Port"
import type { Trace } from "lib/components/primitive-components/Trace/Trace"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("moving a trace between capacitor pins is visible on the next SourceRender", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board routingDisabled schematicDisabled>
      <chip name="U1" footprint="soic8" pinLabels={{ pin1: "VDD" }} />
      <capacitor name="C1" capacitance="100nF" footprint="0402" pcbX={5} />
      <trace from="C1.pin1" to="U1.VDD" />
    </board>,
  )
  const pin1 = circuit.selectOne("C1.pin1") as Port
  const pin2 = circuit.selectOne("C1.pin2") as Port
  const trace = circuit.selectOne("trace") as Trace
  const powerConnections: boolean[][] = []
  circuit.on("renderable:renderLifecycle:SourceRender:end", ({ renderId }) => {
    if (renderId === pin1._renderId) {
      powerConnections.push([
        pin1.isConnectedToPower(),
        pin2.isConnectedToPower(),
      ])
    }
  })

  circuit.render()
  trace.setProps({ from: "C1.pin2", to: "U1.VDD" })
  expect(pin1.isConnectedToPower()).toBe(false)
  expect(pin2.isConnectedToPower()).toBe(true)
  circuit.render()
  expect(powerConnections).toEqual([
    [true, false],
    [false, true],
  ])
})
