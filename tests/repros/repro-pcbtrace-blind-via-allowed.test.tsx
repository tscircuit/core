import { expect, test } from "bun:test"
import type { PcbTraceRoutePoint } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcbtrace route via keeps its blind span when the board allows blind/buried vias", async () => {
  const { circuit } = getTestFixture()
  const route = [
    { route_type: "wire", x: -6, y: 0, width: 0.3, layer: "top" },
    { route_type: "wire", x: 0, y: 0, width: 0.3, layer: "top" },
    {
      route_type: "via",
      x: 0,
      y: 0,
      from_layer: "top",
      to_layer: "inner1",
    },
    { route_type: "wire", x: 0, y: 0, width: 0.3, layer: "inner1" },
    { route_type: "wire", x: 6, y: 0, width: 0.3, layer: "inner1" },
  ] satisfies PcbTraceRoutePoint[]
  circuit.add(
    <board width={16} height={8} layers={4} allowBlindAndBuriedVias>
      <pcbtrace route={route} />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_via.list().map((via) => via.layers)).toEqual([
    ["top", "inner1"],
  ])
})
