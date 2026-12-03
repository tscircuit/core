import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("through vias expose inner-layer ports for traces on four-layer boards", async () => {
  const { circuit } = getTestFixture()
  circuit.schematicDisabled = true
  circuit.add(
    <board width={12} height={4} layers={4} routeRemaining={false}>
      <via name="VA" pcbX={-2.5} fromLayer="top" toLayer="bottom" />
      <via name="VB" pcbX={2.5} fromLayer="top" toLayer="bottom" />
      <trace
        from="VA.inner2"
        to="VB.inner2"
        pcbPath={["VA.inner2", "VB.inner2"]}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.source_port.list().map((port) => port.name)).toEqual([
    "top",
    "inner1",
    "inner2",
    "bottom",
    "top",
    "inner1",
    "inner2",
    "bottom",
  ])
  expect(circuit.db.source_trace_not_connected_error.list()).toEqual([])
  expect(circuit.db.pcb_trace.list()).toHaveLength(1)
  expect(circuit.db.pcb_trace.list()[0].route).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        route_type: "wire",
        layer: "inner2",
        x: -2.5,
        y: 0,
      }),
      expect.objectContaining({
        route_type: "wire",
        layer: "inner2",
        x: 2.5,
        y: 0,
      }),
    ]),
  )
})
