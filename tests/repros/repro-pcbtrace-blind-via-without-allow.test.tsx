import { expect, test } from "bun:test"
import type { PcbTraceRoutePoint } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test.failing("pcbtrace route via is a through via by default", async () => {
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
      outer_diameter: 1.2,
      hole_diameter: 0.6,
    },
    { route_type: "wire", x: 0, y: 0, width: 0.3, layer: "inner1" },
    { route_type: "wire", x: 6, y: 0, width: 0.3, layer: "inner1" },
  ] satisfies PcbTraceRoutePoint[]
  circuit.add(
    <board width={16} height={8} layers={4}>
      <pcbtrace route={route} />
      <pcbnotetext
        pcbX={0}
        pcbY={2.5}
        layer="bottom"
        fontSize={0.6}
        text="BOTTOM VIEW: THROUGH VIA EXPECTED"
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    layer: "bottom",
    showPcbNotes: true,
  })
  expect(circuit.db.pcb_via.list().map((via) => via.layers)).toEqual([
    ["top", "inner1", "inner2", "bottom"],
  ])
})
