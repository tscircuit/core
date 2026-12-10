import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("circuitJson import keeps pcb traces that have no source trace", () => {
  const { circuit: original } = getTestFixture()
  original.add(
    <board width="10mm" height="10mm" routeRemaining={false}>
      <pcbtrace
        route={[
          { route_type: "wire", x: -3, y: 0, width: 0.2, layer: "top" },
          { route_type: "wire", x: 0, y: 0, width: 0.2, layer: "top" },
          {
            route_type: "via",
            x: 0,
            y: 0,
            from_layer: "top",
            to_layer: "bottom",
          },
          { route_type: "wire", x: 0, y: 0, width: 0.2, layer: "bottom" },
          { route_type: "wire", x: 3, y: 2, width: 0.2, layer: "bottom" },
        ]}
      />
    </board>,
  )
  original.render()
  const circuitJson = original.getCircuitJson()

  const { circuit } = getTestFixture()
  circuit.add(<board circuitJson={circuitJson} routeRemaining={false} />)
  circuit.render()

  expect(circuit.db.pcb_trace.list()).toHaveLength(1)
  expect(circuit.db.pcb_trace.list()[0].route).toHaveLength(5)
  expect(circuit.db.pcb_via.list()).toHaveLength(1)
})
