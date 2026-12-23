import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("replaying a saved phase path does not duplicate via contacts", async () => {
  const { circuit } = getTestFixture()
  const route = [
    { route_type: "wire", x: -2.175, y: 0, width: 0.15, layer: "top" },
    { route_type: "wire", x: -1, y: 0, width: 0.15, layer: "top" },
    { route_type: "via", x: -1, y: 0, from_layer: "top", to_layer: "bottom" },
    { route_type: "wire", x: -1, y: 0, width: 0.15, layer: "bottom" },
    { route_type: "wire", x: 1, y: 0, width: 0.15, layer: "bottom" },
    { route_type: "via", x: 1, y: 0, from_layer: "bottom", to_layer: "top" },
    { route_type: "wire", x: 1, y: 0, width: 0.15, layer: "top" },
    { route_type: "wire", x: 2.175, y: 0, width: 0.15, layer: "top" },
  ] as const
  let exportedRouteLength: number | undefined
  circuit.on("autorouting:end", (e) => {
    exportedRouteLength = e.pcbTracePaths?.[0]?.route.length
  })
  circuit.add(
    <board width={12} height={8} autorouter="auto_local">
      <autoroutingphase
        phaseIndex={0}
        pcbTracePaths={[{ connection: ".R1 > port.pin2", route: [...route] }]}
      />
      <resistor name="R1" resistance="1k" footprint="0603" pcbX={-3} />
      <resistor name="R2" resistance="1k" footprint="0603" pcbX={3} />
      <trace from="R1.pin2" to="R2.pin1" routingPhaseIndex={0} />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_trace.list()[0]!.route).toHaveLength(route.length)
  expect(exportedRouteLength).toBe(route.length)
  expect(circuit.db.pcb_via.list()).toHaveLength(2)
})
